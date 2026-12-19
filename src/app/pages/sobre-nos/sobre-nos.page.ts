import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonButtons,
  IonIcon,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  chevronBackOutline,
  chevronForwardOutline,
  checkmarkCircleOutline,
} from 'ionicons/icons';

interface Membro {
  nome: string;
  cargo: string;
  foto: string;
  descricao: string;
  qualificacoes: string[];
}

@Component({
  selector: 'app-sobre-nos',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonButtons,
    IonIcon,
  ],
  templateUrl: './sobre-nos.page.html',
  styleUrls: ['./sobre-nos.scss'],
})
export class SobreNosPage {
  currentIndex = 0;

  membros: Membro[] = [
    {
      nome: 'Gabriel Da Silva',
      cargo: 'Desenvolvedor & Co-fundador',
      foto: 'assets/images/gabriel.png',
      descricao:
        'Estudante de Análise e Desenvolvimento de Sistemas, apaixonado por tecnologia mobile e desenvolvimento de aplicações financeiras. Responsável pela arquitetura do projeto Fluxo.',
      qualificacoes: [
        'Desenvolvimento Mobile com Ionic/Angular',
        'Integração com Firebase',
        'Design de interfaces UI/UX',
        'Versionamento com Git',
      ],
    },
    {
      nome: 'Lucas Moura',
      cargo: 'Desenvolvedor & Co-fundador',
      foto: 'assets/images/lucas.png',
      descricao:
        'Estudante de Análise e Desenvolvimento de Sistemas, com foco em desenvolvimento front-end e experiência do usuário. Contribuiu ativamente na construção das telas e fluxos do Fluxo.',
      qualificacoes: [
        'Desenvolvimento Front-end Angular',
        'Prototipação no Figma',
        'Estilização com SCSS',
        'Lógica de negócio e serviços',
      ],
    },
    {
      nome: 'Patrick Ribeiro',
      cargo: 'Desenvolvedor & Co-fundador',
      foto: 'assets/images/patrick.png',
      descricao:
        'Estudante de Análise e Desenvolvimento de Sistemas, especializado em integração de APIs e geração de builds para Android. Responsável pela publicação e geração do APK do Fluxo.',
      qualificacoes: [
        'Integração de APIs REST',
        'Geração de APK com Capacitor',
        'Configuração do ambiente Android',
        'Testes e controle de qualidade',
      ],
    },
  ];

  constructor(private router: Router) {
    addIcons({
      chevronBackOutline,
      chevronForwardOutline,
      checkmarkCircleOutline,
    });
  }

  proximo(): void {
    if (this.currentIndex < this.membros.length - 1) {
      this.currentIndex++;
    }
  }

  anterior(): void {
    if (this.currentIndex > 0) {
      this.currentIndex--;
    }
  }

  goBack(): void {
    this.router.navigate(['/perfil']);
  }
}