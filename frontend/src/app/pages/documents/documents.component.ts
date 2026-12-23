import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';

interface DocLink {
  title: string;
  description: string;
  url: string;
  icon: string;
}

@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatDividerModule],
  template: `
    <div class="page-container">
      <h1>Documents</h1>

      <mat-card>
        <mat-card-header>
          <mat-card-title>Ressources du projet OliveSmart</mat-card-title>
          <mat-card-subtitle>
            Article scientifique et guide d'utilisation de la plateforme
          </mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          @for (doc of docs; track doc.url) {
            <div class="doc-row">
              <mat-icon>{{ doc.icon }}</mat-icon>
              <div class="doc-text">
                <h3>{{ doc.title }}</h3>
                <p>{{ doc.description }}</p>
              </div>
              <a mat-raised-button color="primary" [href]="doc.url" target="_blank" rel="noopener">
                Ouvrir
              </a>
            </div>
            <mat-divider></mat-divider>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .doc-row {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px 0;
      }
      .doc-text {
        flex: 1;
      }
      .doc-text h3 {
        margin: 0 0 4px 0;
      }
      .doc-text p {
        margin: 0;
        color: rgba(0, 0, 0, 0.6);
      }
    `
  ]
})
export class DocumentsComponent {
  readonly docs: DocLink[] = [
    {
      title: 'Article scientifique',
      description:
        "Publication décrivant la méthode de prédiction de l'irrigation (deep learning + bilan hydrique FAO-56).",
      url: 'https://example.com/olivesmart/article',
      icon: 'article'
    },
    {
      title: "Guide d'utilisation",
      description:
        "Guide pas à pas pour lancer la plateforme, préparer les données et interpréter les prédictions.",
      url: 'https://example.com/olivesmart/guide',
      icon: 'menu_book'
    }
  ];
}
