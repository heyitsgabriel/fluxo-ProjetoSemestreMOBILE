import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { FinanceService } from '../../services/finance.service';
import { take } from 'rxjs/operators';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonButtons,
  IonIcon,
  IonCard,
  IonCardContent,
  IonInput,
  IonLabel,
  IonFooter,
  IonModal,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  chevronBackOutline,
  walletOutline,
  checkmarkCircleOutline,
  alertCircleOutline,
  closeOutline,
} from 'ionicons/icons';

@Component({
  selector: 'app-adicionar-saldo',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonButtons,
    IonIcon,
    IonCard,
    IonCardContent,
    IonInput,
    IonLabel,
    IonFooter,
    IonModal,
  ],
  templateUrl: './adicionar-saldo.page.html',
  styleUrls: ['./adicionar-saldo.page.scss'],
})
export class AdicionarSaldoPage {
  amount: string = '';
  isAlertModalOpen: boolean = false;
  alertMessage: string = '';

  constructor(
    private router: Router,
    private authService: AuthService,
    private financeService: FinanceService
  ) {
    addIcons({
      chevronBackOutline,
      walletOutline,
      checkmarkCircleOutline,
      alertCircleOutline,
      closeOutline,
    });
  }

  goBack(): void {
    this.router.navigate(['/carteira']);
  }

  showAlert(message: string) {
    this.alertMessage = message;
    this.isAlertModalOpen = true;
  }

  async confirmAddBalance(): Promise<void> {
    if (!this.amount || parseFloat(this.amount) <= 0) {
      this.showAlert('Por favor, insira um valor válido para adicionar.');
      return;
    }

    try {
      const user = await this.authService.user$.pipe(take(1)).toPromise();
      if (!user) {
        this.showAlert('Erro: Usuário não autenticado');
        return;
      }

      const currentData = this.financeService.current;
      if (!currentData) {
        this.showAlert('Erro ao carregar dados. Tente novamente.');
        return;
      }

      const newBalance = currentData.saldo + parseFloat(this.amount);
      await this.financeService.setSaldo(user.uid, newBalance);

      this.amount = '';
      this.router.navigate(['/carteira']);
    } catch (error) {
      console.error('Erro ao adicionar saldo:', error);
      this.showAlert('Erro ao adicionar saldo. Tente novamente.');
    }
  }
}
