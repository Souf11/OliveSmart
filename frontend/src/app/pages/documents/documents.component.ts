import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h2>Documents</h2>
          <p>Article scientifique du projet OliveSmart (réservé à l'administrateur)</p>
        </div>
      </div>

      <mat-card class="doc-card" (click)="downloadArticle()">
        <div class="doc-left">
          <div class="pdf-badge">
            <mat-icon>picture_as_pdf</mat-icon>
          </div>
          <div class="doc-info">
            <span class="doc-tag">ARTICLE PDF</span>
            <h3>OliveSmart — Article scientifique</h3>
            <p class="muted">
              Cliquez n'importe où sur cette carte ou sur le bouton pour télécharger
              <strong>olivesmart.pdf</strong>.
            </p>
          </div>
        </div>

        <a
          mat-raised-button
          color="primary"
          href="assets/olivesmart.pdf"
          download="olivesmart.pdf"
          (click)="$event.stopPropagation()"
        >
          <mat-icon>download</mat-icon>
          Télécharger olivesmart.pdf
        </a>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .doc-card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 20px;
        padding: 26px 28px !important;
        max-width: 780px;
        cursor: pointer;
      }
      .doc-card:hover {
        transform: translateY(-2px);
        box-shadow: var(--os-shadow-hover) !important;
        border-color: #95d5b2 !important;
      }
      .doc-left {
        display: flex;
        align-items: center;
        gap: 18px;
      }
      .pdf-badge {
        width: 58px;
        height: 58px;
        border-radius: 14px;
        background: #fef2f2;
        color: #b91c1c;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .pdf-badge mat-icon {
        font-size: 32px;
        width: 32px;
        height: 32px;
      }
      .doc-tag {
        display: inline-block;
        background: var(--os-accent-soft);
        color: var(--os-primary-mid);
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        padding: 3px 9px;
        border-radius: 999px;
        margin-bottom: 6px;
      }
      .doc-info h3 {
        margin: 0 0 4px;
        font-size: 1.15rem;
        font-weight: 700;
      }
      .doc-info p {
        margin: 0;
      }
    `
  ]
})
export class DocumentsComponent {
  downloadArticle(): void {
    const link = document.createElement('a');
    link.href = 'assets/olivesmart.pdf';
    link.download = 'olivesmart.pdf';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
}
