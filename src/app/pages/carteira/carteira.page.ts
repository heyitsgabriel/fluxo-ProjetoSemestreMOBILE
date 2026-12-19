import { Component, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular/standalone';
import { AuthService } from '../../services/auth.service';
import { FinanceService, Transaction } from '../../services/finance.service';
import { take } from 'rxjs/operators';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonButtons,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonText,
  IonFooter,
  IonSegment,
  IonSegmentButton,
  IonNote,
  IonAvatar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  chevronBackOutline,
  notificationsOutline,
  homeOutline,
  statsChartOutline,
  walletOutline,
  personOutline,
  add,
  bulbOutline,
  checkmarkCircleOutline,
  pencilOutline,
  calendarOutline,
  cashOutline,
} from 'ionicons/icons';

@Component({
  selector: 'app-carteira',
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
    IonList,
    IonItem,
    IonLabel,
    IonText,
    IonFooter,
    IonSegment,
    IonSegmentButton,
    IonNote,
    IonAvatar,
    DecimalPipe
  ],
  templateUrl: './carteira.page.html',
  styleUrls: ['./carteira.page.scss'],
})
export class CarteiraPage implements OnInit {
  activeTab: string = 'wallet';
  selectedSegment: string = 'transactions';
  balance: number = 0;

  transactions: Transaction[] = [];
  
  // Dados da Renda Agendada
  salarioAgendado: number = 0;
  diaPagamento: number = 5;

  private readonly brandColors: Record<string, string> = {
    netflix: '#E50914', spotify: '#1DB954', uber: '#000000',
    ifood: '#EA1D2C', amazon: '#FF9900', nubank: '#820AD1',
    mcdonalds: '#DA291C', steam: '#1B2838', youtube: '#FF0000',
    paypal: '#003087', starbucks: '#00704A',
  };

  private readonly brandSvgs: Record<string, string> = {
    netflix:   `<rect width="48" height="48" rx="10" fill="#E50914"/><text x="24" y="36" font-size="30" font-weight="900" fill="white" text-anchor="middle" font-family="Arial,sans-serif">N</text>`,
    spotify:   `<rect width="48" height="48" rx="10" fill="#1DB954"/><path d="M13 19 Q24 13 35 17" stroke="white" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M14 25 Q24 20 34 23" stroke="white" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M16 31 Q24 27 32 29" stroke="white" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
    uber:      `<rect width="48" height="48" rx="10" fill="#000000"/><text x="24" y="31" font-size="17" font-weight="900" fill="white" text-anchor="middle" font-family="Arial,sans-serif">UBER</text>`,
    ifood:     `<rect width="48" height="48" rx="10" fill="#EA1D2C"/><text x="24" y="33" font-size="22" font-weight="900" fill="white" text-anchor="middle" font-family="Arial,sans-serif">iFood</text>`,
    amazon:    `<rect width="48" height="48" rx="10" fill="#FF9900"/><text x="24" y="26" font-size="13" font-weight="900" fill="#232F3E" text-anchor="middle" font-family="Arial,sans-serif">amazon</text><path d="M13 34 Q24 42 35 34" stroke="#232F3E" stroke-width="2.5" fill="none" stroke-linecap="round"/><polygon points="32,31 35,34 32,37" fill="#232F3E"/>`,
    nubank:    `<rect width="48" height="48" rx="10" fill="#820AD1"/><text x="24" y="32" font-size="22" font-weight="900" fill="white" text-anchor="middle" font-family="Arial,sans-serif">Nu</text>`,
    mcdonalds: `<rect width="48" height="48" rx="10" fill="#DA291C"/><text x="24" y="38" font-size="34" font-weight="900" fill="#FFC72C" text-anchor="middle" font-family="Arial,sans-serif">M</text>`,
    steam:     `<rect width="48" height="48" rx="10" fill="#1B2838"/><text x="24" y="31" font-size="12" font-weight="700" fill="white" text-anchor="middle" font-family="Arial,sans-serif">STEAM</text>`,
    youtube:   `<rect width="48" height="48" rx="10" fill="white"/><rect x="3" y="11" width="42" height="26" rx="6" fill="#FF0000"/><polygon points="19,16 19,32 34,24" fill="white"/>`,
    paypal:    `<rect width="48" height="48" rx="10" fill="white"/><text x="11" y="33" font-size="26" font-weight="900" fill="#003087" font-family="Arial,sans-serif">P</text><text x="23" y="33" font-size="26" font-weight="900" fill="#009CDE" font-family="Arial,sans-serif">P</text>`,
  };

  constructor(
    private router: Router,
    private authService: AuthService,
    private financeService: FinanceService,
    private alertCtrl: AlertController,
  ) {
    addIcons({
      chevronBackOutline,
      notificationsOutline,
      homeOutline,
      statsChartOutline,
      walletOutline,
      personOutline,
      add,
      bulbOutline,
      checkmarkCircleOutline,
      pencilOutline,
      calendarOutline,
      cashOutline,
    });
  }

  ngOnInit(): void {
    this.refresh();
  }

  ionViewWillEnter(): void {
    this.refresh();
  }

  private async refresh(): Promise<void> {
    try {
      const user = await this.authService.user$.pipe(take(1)).toPromise();
      if (!user) return;

      // Verificar e processar salário se necessário
      await this.financeService.checkAndProcessSalary(user.uid);

      // Carregar dados financeiros do Firebase
      await this.financeService.initializeForUser(user.uid);
      const financeData = this.financeService.current;

      if (financeData) {
        this.balance = financeData.saldo;
        this.transactions = financeData.transacoes;
        this.salarioAgendado = financeData.salarioAgendado || 0;
        this.diaPagamento = financeData.diaPagamento || 5;
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  }

  async editarSalario(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Configurar Salário',
      message: 'Defina o valor e o dia do pagamento mensal.',
      cssClass: 'edit-name-alert',
      inputs: [
        {
          name: 'valor',
          type: 'number',
          value: this.salarioAgendado,
          placeholder: 'Valor do salário',
        },
        {
          name: 'dia',
          type: 'number',
          value: this.diaPagamento,
          placeholder: 'Dia do mês (1-28)',
          min: 1,
          max: 28
        },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salvar',
          handler: async (data) => {
            const novoValor = parseFloat(data.valor);
            let novoDia = parseInt(data.dia);
            
            if (isNaN(novoValor) || novoValor < 0) return;
            if (isNaN(novoDia) || novoDia < 1 || novoDia > 28) novoDia = 5;

            try {
              const user = await this.authService.user$.pipe(take(1)).toPromise();
              if (user) {
                await this.financeService.setSalarioAgendado(user.uid, novoValor, novoDia);
                this.salarioAgendado = novoValor;
                this.diaPagamento = novoDia;
              }
            } catch (error) {
              console.error('Erro ao atualizar salário:', error);
            }
          },
        },
      ],
    });
    await alert.present();
  }

  isEmojiIcon(icon: string): boolean {
    return icon.length <= 4 && /\p{Emoji}/u.test(icon);
  }

  async editarSaldo(): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Editar saldo',
      cssClass: 'edit-name-alert',
      inputs: [
        {
          name: 'valor',
          type: 'number',
          value: this.balance,
          placeholder: 'Novo saldo',
        },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salvar',
          handler: async (data) => {
            const novo = parseFloat(data.valor);
            if (!isNaN(novo) && novo >= 0) {
              try {
                const user = await this.authService.user$.pipe(take(1)).toPromise();
                if (user) {
                  await this.financeService.setSaldo(user.uid, novo);
                  this.balance = novo;
                }
              } catch (error) {
                console.error('Erro ao atualizar saldo:', error);
              }
            }
          },
        },
      ],
    });
    await alert.present();
  }

  private svg(content: string): string {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${content}</svg>`
    );
  }

  isBrandIcon(icon: string): boolean {
    return icon in this.brandSvgs || icon === 'starbucks';
  }

  getBrandSvg(key: string): string {
    if (key === 'starbucks') return 'assets/starbucks.png';
    const content = this.brandSvgs[key] ?? '';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${content}</svg>`
    );
  }

  getIcon(icon: string): string {
    if (this.isBrandIcon(icon)) {
      return this.getBrandSvg(icon);
    }
    return '';
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  segmentChanged(event: any) {
    this.selectedSegment = event.detail.value;
  }

  setActiveTab(tab: string): void {
    if (tab === 'home') {
      this.router.navigate(['/home']);
    } else if (tab === 'stats') {
      this.router.navigate(['/statistics']);
    } else if (tab === 'wallet') {
      // Já estamos aqui
    } else if (tab === 'profile') {
      this.router.navigate(['/perfil']);
    }
  }

  onFabClick(): void {
    this.router.navigate(['/adicionar-gasto']);
  }

  addBalance() {
    this.router.navigate(['/adicionar-saldo']);
  }
}
