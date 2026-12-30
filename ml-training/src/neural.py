import copy

import numpy as np
import torch
from torch import nn
from tqdm import tqdm


class LSTM(nn.Module):
    def __init__(self, inputs, width):
        super().__init__()
        self.recurrent = nn.LSTM(inputs, width, batch_first=True)
        self.readout = nn.Linear(width, 1)

    def forward(self, x):
        states, _ = self.recurrent(x)
        return self.readout(states[:, -1]).squeeze(1)


class CausalBlock(nn.Module):
    def __init__(self, width, dilation):
        super().__init__()
        self.padding = 2 * dilation
        self.conv = nn.Conv1d(width, width, 3, dilation=dilation)
        self.dropout = nn.Dropout(0.10)

    def forward(self, x):
        return x + self.dropout(torch.relu(self.conv(nn.functional.pad(x, (self.padding, 0)))))


class TCN(nn.Module):
    def __init__(self, inputs, width, levels):
        super().__init__()
        self.project = nn.Conv1d(inputs, width, 1)
        self.blocks = nn.Sequential(*(CausalBlock(width, 2 ** level) for level in range(levels)))
        self.readout = nn.Linear(width, 1)

    def forward(self, x):
        states = self.blocks(self.project(x.transpose(1, 2)))
        return self.readout(states[:, :, -1]).squeeze(1)


def make_network(family, inputs, width, levels=2, **_):
    return LSTM(inputs, width) if family == "lstm" else TCN(inputs, width, levels)


def fit_network(family, X, y, Xv, yv, params, device, seed, progress=True):
    torch.manual_seed(seed)
    model = make_network(family, X.shape[2], **params).to(device)
    optimizer = torch.optim.AdamW(model.parameters(), lr=params["lr"])
    scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(optimizer, patience=2, factor=0.5)
    loss_fn = nn.SmoothL1Loss()
    batch = params["batch"]
    ds = torch.utils.data.TensorDataset(torch.from_numpy(X), torch.tensor(y, dtype=torch.float32))
    loader = torch.utils.data.DataLoader(ds, batch_size=batch, shuffle=True,
                                         generator=torch.Generator().manual_seed(seed))
    xv = torch.from_numpy(Xv).to(device)
    yv = torch.tensor(yv, dtype=torch.float32, device=device)
    history = []
    best, state, stale = np.inf, None, 0
    for epoch in tqdm(range(params["epochs"]), desc=family.upper(), disable=not progress):
        model.train()
        cumulative = 0.0
        for x, labels in loader:
            optimizer.zero_grad(set_to_none=True)
            loss = loss_fn(model(x.to(device)), labels.to(device))
            if not torch.isfinite(loss):
                raise FloatingPointError(f"Perte non finie pour {family}")
            loss.backward()
            nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
            cumulative += loss.item() * len(x)
        model.eval()
        with torch.no_grad():
            predictions = torch.cat([model(chunk) for chunk in xv.split(batch)])
            validation = loss_fn(predictions, yv).item()
            mae = torch.mean(torch.abs(predictions.clamp_min(0) - yv)).item()
        if not np.isfinite(validation):
            raise FloatingPointError(f"Perte de validation non finie pour {family}")
        history.append(dict(epoch=epoch + 1, loss=cumulative / len(ds),
                            val_loss=validation, val_mae=mae, lr=optimizer.param_groups[0]["lr"]))
        scheduler.step(validation)
        if mae < best - 1e-5:
            best, stale = mae, 0
            state = copy.deepcopy(model.state_dict())
        else:
            stale += 1
            if stale >= params["patience"]:
                break
    model.load_state_dict(state)
    return model, history


def infer_network(model, values, device):
    model.eval()
    with torch.no_grad():
        x = torch.from_numpy(values)
        return torch.cat([model(chunk.to(device)).cpu() for chunk in x.split(256)]).numpy()
