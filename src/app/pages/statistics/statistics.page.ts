import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { take } from 'rxjs/operators';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardContent,
  IonButton, IonButtons, IonIcon, IonList, IonItem, IonLabel, IonText,
  IonFooter, IonSegment, IonSegmentButton, IonNote, IonSpinner, IonModal,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  chevronBackOutline, shareOutline, statsChartOutline, homeOutline,
  walletOutline, personOutline, add, arrowDownOutline, arrowUpOutline,
  downloadOutline, gridOutline, closeOutline,
} from 'ionicons/icons';
import { AuthService } from '../../services/auth.service';
import { FinanceService, Transaction } from '../../services/finance.service';
import { Subject } from 'rxjs';

type Period = 'Dia' | 'Semana' | 'Mês' | 'Ano';

interface DataPoint { label: string; value: number; }
interface ChartPoint { x: number; y: number; label: string; value: number; }
interface ExpenseItem { id: string; name: string; date: string; amount: number; icon: string; color: string; }
interface ExpenseCategory {
  id: string;
  name: string;
  amount: number;
  percentage: number;
  color: string;
  icon: string;
  isBrand?: boolean;
}

const PERIOD_DAYS: Record<Period, number> = {
  'Dia': 2, 'Semana': 7, 'Mês': 30, 'Ano': 365,
};

@Component({
  selector: 'app-statistics',
  standalone: true,
  imports: [
    CommonModule, DecimalPipe,
    IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardContent,
    IonButton, IonButtons, IonIcon, IonList, IonItem, IonLabel, IonText,
    IonFooter, IonSegment, IonSegmentButton, IonNote, IonSpinner, IonModal,
  ],
  templateUrl: './statistics.page.html',
  styleUrls: ['./statistics.page.scss'],
})
export class StatisticsPage implements OnInit, OnDestroy {
  activeTab = 'stats';
  selectedPeriod: Period = 'Mês';
  loadingUsd = false;
  generatingPdf = false;
  loadingExpenses = false;

  expensePoints: ChartPoint[] = [];
  usdPoints: ChartPoint[] = [];

  expenses: ExpenseItem[] = [];
  expenseCategories: ExpenseCategory[] = [];
  selectedTransaction: Transaction | null = null;
  isDetailModalOpen: boolean = false;

  private readonly SVG_W = 400;
  private readonly SVG_H = 200;
  private readonly MARGIN_X = 30;
  private readonly MARGIN_TOP = 20;
  private readonly MARGIN_BOTTOM = 35;

  private destroy$ = new Subject<void>();

  private readonly categoryMeta: Record<string, { color: string; icon: string }> = {
    'Alimentação':    { color: '#FF9F43', icon: '🍔' },
    'Transporte':     { color: '#3498DB', icon: '🚗' },
    'Entretenimento': { color: '#9B59B6', icon: '🎬' },
    'Conta':          { color: '#E74C3C', icon: '📄' },
    'Outros':         { color: '#95A5A6', icon: '📦' },
  };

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
    private http: HttpClient,
    private authService: AuthService,
    private financeService: FinanceService
  ) {
    addIcons({
      chevronBackOutline, shareOutline, statsChartOutline, homeOutline,
      walletOutline, personOutline, add, arrowDownOutline, arrowUpOutline,
      downloadOutline, gridOutline, closeOutline,
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  async loadData(): Promise<void> {
    try {
      const user = await this.authService.user$.pipe(take(1)).toPromise();
      if (!user) return;

      // Carregar dados financeiros do Firebase
      await this.financeService.initializeForUser(user.uid);
      this.updateExpenses();
      this.loadPeriod(this.selectedPeriod);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  }

  private updateExpenses(): void {
    const financeData = this.financeService.current;
    if (!financeData) {
      this.expenses = [];
      this.expenseCategories = [];
      return;
    }

    // Calcular categorias de despesa
    this.expenseCategories = this.computeCategories(financeData.transacoes);

    // Preparar lista de gastos para exibição (últimas 3 despesas)
    const expenseTransactions = financeData.transacoes
      .filter(t => t.type === 'expense')
      .slice(0, 3);

    this.expenses = expenseTransactions.map((t, i) => ({
      id: t.id,
      name: t.name,
      date: this.formatDate(t.date),
      amount: t.amount,
      icon: t.icon,
      color: this.getColorForIcon(t.icon),
    }));
  }

  private computeCategories(transactions: Transaction[]): ExpenseCategory[] {
    const expenseTransactions = transactions.filter(t => t.type === 'expense');
    const total = expenseTransactions.reduce((s, t) => s + t.amount, 0);
    if (total === 0) return [];

    const grouped: Record<string, { amount: number; icon: string }> = {};
    for (const t of expenseTransactions) {
      const key = t.category || 'Outros';
      if (!grouped[key]) grouped[key] = { amount: 0, icon: t.icon };
      grouped[key].amount += t.amount;
    }

    return Object.entries(grouped).map(([name, data], i) => {
      const isBrand = this.isBrandIcon(data.icon);
      const meta = this.categoryMeta[name];
      const color = isBrand
        ? (this.brandColors[data.icon] ?? '#95A5A6')
        : (meta?.color ?? '#95A5A6');
      return {
        id: String(i + 1),
        name,
        amount: data.amount,
        percentage: Math.round((data.amount / total) * 100),
        color,
        icon: data.icon,
        isBrand,
      };
    }).sort((a, b) => b.amount - a.amount);
  }

  private formatDate(dateString: string): string {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = now.getTime() - date.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) return 'Hoje';
      if (diffDays === 1) return 'Ontem';
      if (diffDays < 7) return `${diffDays} dias atrás`;

      return date.toLocaleDateString('pt-BR', { year: '2-digit', month: 'short', day: 'numeric' });
    } catch {
      return dateString;
    }
  }

  private getColorForIcon(icon: string): string {
    if (icon in this.brandColors) return this.brandColors[icon];
    return '#95A5A6';
  }

  setBrandSvg(key: string): string {
    if (key === 'starbucks') return 'assets/starbucks.png';
    const content = this.brandSvgs[key] ?? '';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${content}</svg>`
    );
  }

  isBrandIcon(icon: string): boolean {
    return icon in this.brandSvgs || icon === 'starbucks';
  }

  getIcon(icon: string): string {
    if (this.isBrandIcon(icon)) return this.setBrandSvg(icon);
    return icon;
  }

  isImageIcon(icon: string): boolean {
    return this.isBrandIcon(icon);
  }

  setPeriod(period: Period): void {
    this.selectedPeriod = period;
    this.loadPeriod(period);
  }

  private loadPeriod(period: Period): void {
    // Gerar dados de gráfico a partir das transações reais
    const expenseData = this.generateExpenseDataForPeriod(period);
    this.expensePoints = this.computePoints(expenseData);
    this.fetchUsd(PERIOD_DAYS[period], expenseData.length);
  }

  private generateExpenseDataForPeriod(period: Period): DataPoint[] {
    const financeData = this.financeService.current;
    if (!financeData || financeData.transacoes.length === 0) {
      return this.getEmptyDataPoints(period);
    }

    const now = new Date();
    const expenses = financeData.transacoes.filter(t => t.type === 'expense');

    // Filtrar transações pelo período
    const filteredExpenses = expenses.filter(t => {
      const transDate = new Date(t.date);
      const daysDiff = Math.floor((now.getTime() - transDate.getTime()) / (1000 * 60 * 60 * 24));
      return daysDiff <= PERIOD_DAYS[period];
    });

    if (filteredExpenses.length === 0) {
      return this.getEmptyDataPoints(period);
    }

    // Agrupar por período
    if (period === 'Dia') {
      return this.groupByHour(filteredExpenses);
    } else if (period === 'Semana') {
      return this.groupByDay(filteredExpenses);
    } else if (period === 'Mês') {
      return this.groupByDateOfMonth(filteredExpenses);
    } else {
      return this.groupByMonth(filteredExpenses);
    }
  }

  private groupByHour(expenses: Transaction[]): DataPoint[] {
    const grouped: Record<number, number> = {};
    for (let i = 0; i < 24; i++) grouped[i] = 0;

    for (const exp of expenses) {
      const date = new Date(exp.date);
      const hour = date.getHours();
      grouped[hour] += exp.amount;
    }

    const result: DataPoint[] = [];
    for (let i = 0; i < 24; i += 3) {
      result.push({ label: `${i}h`, value: grouped[i] });
    }
    return result.length > 0 ? result : this.getEmptyDataPoints('Dia');
  }

  private groupByDay(expenses: Transaction[]): DataPoint[] {
    const grouped: Record<string, number> = {
      'Seg': 0, 'Ter': 0, 'Qua': 0, 'Qui': 0, 'Sex': 0, 'Sáb': 0, 'Dom': 0,
    };
    const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

    for (const exp of expenses) {
      const date = new Date(exp.date);
      const dayOfWeek = dayNames[date.getDay()];
      grouped[dayOfWeek] += exp.amount;
    }

    return Object.entries(grouped).map(([label, value]) => ({ label, value }));
  }

  private groupByDateOfMonth(expenses: Transaction[]): DataPoint[] {
    const grouped: Record<number, number> = {};
    for (let i = 1; i <= 31; i++) grouped[i] = 0;

    for (const exp of expenses) {
      const date = new Date(exp.date);
      const day = date.getDate();
      grouped[day] += exp.amount;
    }

    const result: DataPoint[] = [];
    for (let i = 1; i <= 31; i += 5) {
      result.push({ label: String(i).padStart(2, '0'), value: grouped[i] });
    }
    return result.length > 0 ? result : this.getEmptyDataPoints('Mês');
  }

  private groupByMonth(expenses: Transaction[]): DataPoint[] {
    const grouped: Record<string, number> = {
      'Jan': 0, 'Fev': 0, 'Mar': 0, 'Abr': 0, 'Mai': 0, 'Jun': 0,
      'Jul': 0, 'Ago': 0, 'Set': 0, 'Out': 0, 'Nov': 0, 'Dez': 0,
    };
    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

    for (const exp of expenses) {
      const date = new Date(exp.date);
      const month = monthNames[date.getMonth()];
      grouped[month] += exp.amount;
    }

    return Object.entries(grouped).map(([label, value]) => ({ label, value }));
  }

  private getEmptyDataPoints(period: Period): DataPoint[] {
    if (period === 'Dia') {
      return [
        { label: '08h', value: 0 }, { label: '11h', value: 0 },
        { label: '14h', value: 0 }, { label: '17h', value: 0 },
        { label: '20h', value: 0 }, { label: '23h', value: 0 },
      ];
    } else if (period === 'Semana') {
      return [
        { label: 'Seg', value: 0 }, { label: 'Ter', value: 0 },
        { label: 'Qua', value: 0 }, { label: 'Qui', value: 0 },
        { label: 'Sex', value: 0 }, { label: 'Sáb', value: 0 },
        { label: 'Dom', value: 0 },
      ];
    } else if (period === 'Mês') {
      return [
        { label: '01', value: 0 }, { label: '06', value: 0 },
        { label: '11', value: 0 }, { label: '16', value: 0 },
        { label: '21', value: 0 }, { label: '26', value: 0 },
        { label: '31', value: 0 },
      ];
    } else {
      return [
        { label: 'Jan', value: 0 }, { label: 'Fev', value: 0 },
        { label: 'Mar', value: 0 }, { label: 'Abr', value: 0 },
        { label: 'Mai', value: 0 }, { label: 'Jun', value: 0 },
        { label: 'Jul', value: 0 }, { label: 'Ago', value: 0 },
        { label: 'Set', value: 0 }, { label: 'Out', value: 0 },
        { label: 'Nov', value: 0 }, { label: 'Dez', value: 0 },
      ];
    }
  }

  private fetchUsd(days: number, targetCount: number): void {
    this.loadingUsd = true;
    this.http.get<any[]>(`https://economia.awesomeapi.com.br/json/daily/USD-BRL/${days}`).subscribe({
      next: (data) => {
        this.usdPoints = this.mapApiToPoints(data, targetCount);
        this.loadingUsd = false;
      },
      error: () => { this.loadingUsd = false; },
    });
  }

  private mapApiToPoints(apiData: any[], targetCount: number): ChartPoint[] {
    const reversed = [...apiData].reverse();
    const step = Math.max(1, Math.floor(reversed.length / targetCount));
    const sampled: DataPoint[] = [];
    for (let i = 0; i < reversed.length && sampled.length < targetCount; i += step) {
      const d = reversed[i];
      const date: string = d.create_date ?? '';
      sampled.push({ label: date.slice(5, 10), value: parseFloat(d.bid) });
    }
    while (sampled.length < targetCount && sampled.length > 0) {
      sampled.push({ ...sampled[sampled.length - 1] });
    }
    const pts = this.computePoints(sampled);
    return pts.map((p, i) => ({
      ...p,
      x: this.expensePoints[i]?.x ?? p.x,
    }));
  }

  private computePoints(data: DataPoint[]): ChartPoint[] {
    if (data.length === 0) return [];
    const values = data.map(d => d.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const chartW = this.SVG_W - this.MARGIN_X * 2;
    const chartH = this.SVG_H - this.MARGIN_TOP - this.MARGIN_BOTTOM;
    return data.map((d, i) => ({
      x: this.MARGIN_X + (i / Math.max(data.length - 1, 1)) * chartW,
      y: this.MARGIN_TOP + (1 - (d.value - min) / range) * chartH,
      label: d.label,
      value: d.value,
    }));
  }

  generatePath(points: ChartPoint[]): string {
    if (points.length < 2) return '';
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const cpX = (prev.x + curr.x) / 2;
      d += ` C ${cpX},${prev.y} ${cpX},${curr.y} ${curr.x},${curr.y}`;
    }
    return d;
  }

  generateAreaPath(points: ChartPoint[]): string {
    if (points.length < 2) return '';
    const bottomY = this.SVG_H - this.MARGIN_BOTTOM;
    return `${this.generatePath(points)} L ${points[points.length - 1].x},${bottomY} L ${points[0].x},${bottomY} Z`;
  }

  exportarPlanilha(): void {
    const financeData = this.financeService.current;
    if (!financeData) return;

    const expenseTransactions = financeData.transacoes.filter(t => t.type === 'expense');
    const linhas = [
      ['Nome', 'Data', 'Valor (R$)', 'Categoria'],
      ...expenseTransactions.map(e => [e.name, e.date, e.amount.toFixed(2), e.category || 'Outros']),
      [],
      ['Resumo por categoria', this.selectedPeriod],
      ...this.expenseCategories.map(c => [c.name, c.amount.toFixed(2), `${c.percentage}%`]),
    ];

    const csv = linhas
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
      .join('\r\n');

    const bom = '﻿';
    const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fluxo-gastos-${this.selectedPeriod.toLowerCase()}-${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async downloadPDF(): Promise<void> {
    this.generatingPdf = true;

    const element = document.querySelector('ion-content') as HTMLElement;
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#f5f6fa',
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.setFontSize(16);
    pdf.setTextColor(78, 94, 179);
    pdf.text('Relatório de Estatísticas — Fluxo', pdfWidth / 2, 12, { align: 'center' });
    pdf.setFontSize(10);
    pdf.setTextColor(150);
    pdf.text(
      `Período: ${this.selectedPeriod} • Gerado em ${new Date().toLocaleDateString('pt-BR')}`,
      pdfWidth / 2, 18, { align: 'center' }
    );

    pdf.addImage(imgData, 'PNG', 0, 22, pdfWidth, pdfHeight);
    pdf.save(`fluxo-estatisticas-${this.selectedPeriod.toLowerCase()}.pdf`);

    this.generatingPdf = false;
  }

  goBack(): void { this.router.navigate(['/home']); }

  setActiveTab(tab: string): void {
    if (tab === 'home') this.router.navigate(['/home']);
    else if (tab === 'wallet') this.router.navigate(['/carteira']);
    else if (tab === 'profile') this.router.navigate(['/perfil']);
  }

  openTransactionDetail(expenseItem: ExpenseItem): void {
    const financeData = this.financeService.current;
    if (financeData) {
      const transaction = financeData.transacoes.find(t => t.id === expenseItem.id);
      if (transaction) {
        this.selectedTransaction = transaction;
        this.isDetailModalOpen = true;
      }
    }
  }

  closeDetailModal(): void {
    this.isDetailModalOpen = false;
    this.selectedTransaction = null;
  }

  downloadReceipt(): void {
    if (this.selectedTransaction?.receipt) {
      const link = document.createElement('a');
      link.href = this.selectedTransaction.receipt;
      link.download = `comprovante-${this.selectedTransaction.name}.png`;
      link.click();
    }
  }

  isEmojiIcon(icon: string): boolean {
    return icon.length <= 4 && /\p{Emoji}/u.test(icon);
  }

  getTransactionIcon(icon: string): string {
    if (this.isBrandIcon(icon)) {
      return this.setBrandSvg(icon);
    }
    return icon;
  }

  onFabClick(): void { this.router.navigate(['/adicionar-gasto']); }
}
