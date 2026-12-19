import { Injectable, inject } from '@angular/core';
import { Firestore, doc, setDoc, getDoc, updateDoc, collection, query, where, getDocs } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { BehaviorSubject } from 'rxjs';

export interface FinanceData {
  saldo: number;
  renda: number;
  transacoes: Transaction[];
  ultimaAtualizacao: string;
  salarioAgendado?: number;
  diaPagamento?: number;
  ultimoPagamentoProcessado?: string; // Formato YYYY-MM
}

export interface Transaction {
  id: string;
  name: string;
  amount: number;
  date: string;
  category: string;
  icon: string;
  type: 'expense' | 'income';
  receipt?: string;
}

@Injectable({ providedIn: 'root' })
export class FinanceService {
  private firestore = inject(Firestore);
  private auth = inject(Auth);

  private readonly _financeData = new BehaviorSubject<FinanceData | null>(null);
  readonly financeData$ = this._financeData.asObservable();

  get current(): FinanceData | null {
    return this._financeData.value;
  }

  async initializeForUser(uid: string): Promise<void> {
    try {
      const data = await this.getFinanceData(uid);
      this._financeData.next(data);
    } catch (error) {
      console.error('Erro ao inicializar dados financeiros:', error);
    }
  }

  async getFinanceData(uid: string): Promise<FinanceData> {
    const ref = doc(this.firestore, `users/${uid}/finance/data`);
    const snap = await getDoc(ref);

    if (snap.exists()) {
      const data = snap.data() as FinanceData;
      // Inicializar campos novos se não existirem
      if (data.salarioAgendado === undefined) data.salarioAgendado = 0;
      if (data.diaPagamento === undefined) data.diaPagamento = 5;
      return data;
    } else {
      // Criar dados iniciais zerados para novo usuário
      const initialData: FinanceData = {
        saldo: 0,
        renda: 0,
        transacoes: [],
        ultimaAtualizacao: new Date().toISOString(),
        salarioAgendado: 0,
        diaPagamento: 5,
      };
      await setDoc(ref, initialData);
      return initialData;
    }
  }

  async setSaldo(uid: string, valor: number): Promise<void> {
    const ref = doc(this.firestore, `users/${uid}/finance/data`);
    const data = this._financeData.value || (await this.getFinanceData(uid));
    const updated = {
      ...data,
      saldo: valor,
      ultimaAtualizacao: new Date().toISOString(),
    };
    await updateDoc(ref, updated);
    this._financeData.next(updated);
  }

  async setRenda(uid: string, valor: number): Promise<void> {
    const ref = doc(this.firestore, `users/${uid}/finance/data`);
    const data = this._financeData.value || (await this.getFinanceData(uid));
    const updated = {
      ...data,
      renda: valor,
      ultimaAtualizacao: new Date().toISOString(),
    };
    await updateDoc(ref, updated as Record<string, any>);
    this._financeData.next(updated);
  }

  async setSalarioAgendado(uid: string, valor: number, dia: number): Promise<void> {
    const ref = doc(this.firestore, `users/${uid}/finance/data`);
    const data = this._financeData.value || (await this.getFinanceData(uid));
    const updated = {
      ...data,
      salarioAgendado: valor,
      diaPagamento: dia,
      ultimaAtualizacao: new Date().toISOString(),
    };
    await updateDoc(ref, updated as Record<string, any>);
    this._financeData.next(updated);
  }

  async checkAndProcessSalary(uid: string): Promise<void> {
    const data = this._financeData.value || (await this.getFinanceData(uid));
    if (!data.salarioAgendado || data.salarioAgendado <= 0) return;

    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${now.getMonth() + 1}`;
    const today = now.getDate();

    if (today >= (data.diaPagamento || 5) && data.ultimoPagamentoProcessado !== currentMonth) {
      // Processar pagamento
      const newSaldo = data.saldo + data.salarioAgendado;
      const newTransaction: Transaction = {
        id: Date.now().toString(),
        name: 'Salário Mensal',
        amount: data.salarioAgendado,
        date: now.toISOString().split('T')[0],
        category: 'Salário',
        icon: '💰',
        type: 'income',
      };

      const updated = {
        ...data,
        saldo: newSaldo,
        transacoes: [newTransaction, ...data.transacoes],
        ultimoPagamentoProcessado: currentMonth,
        ultimaAtualizacao: now.toISOString(),
      };

      const ref = doc(this.firestore, `users/${uid}/finance/data`);
      await updateDoc(ref, updated as Record<string, any>);
      this._financeData.next(updated);
    }
  }

  async addTransaction(uid: string, transaction: Omit<Transaction, 'id'>): Promise<void> {
    const ref = doc(this.firestore, `users/${uid}/finance/data`);
    const data = this._financeData.value || (await this.getFinanceData(uid));
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString(),
    };

    // Se for despesa, subtrair do saldo
    let newSaldo = data.saldo;
    if (transaction.type === 'expense') {
      newSaldo -= transaction.amount;
    } else if (transaction.type === 'income') {
      newSaldo += transaction.amount;
    }

    const updated = {
      ...data,
      saldo: newSaldo,
      transacoes: [newTransaction, ...data.transacoes],
      ultimaAtualizacao: new Date().toISOString(),
    };
    await updateDoc(ref, updated as Record<string, any>);
    this._financeData.next(updated);
  }

  async removeTransaction(uid: string, transactionId: string): Promise<void> {
    const ref = doc(this.firestore, `users/${uid}/finance/data`);
    const data = this._financeData.value || (await this.getFinanceData(uid));
    
    const transaction = data.transacoes.find(t => t.id === transactionId);
    if (!transaction) return;

    // Reverter o valor do saldo
    let newSaldo = data.saldo;
    if (transaction.type === 'expense') {
      newSaldo += transaction.amount;
    } else if (transaction.type === 'income') {
      newSaldo -= transaction.amount;
    }

    const updated = {
      ...data,
      saldo: newSaldo,
      transacoes: data.transacoes.filter(t => t.id !== transactionId),
      ultimaAtualizacao: new Date().toISOString(),
    };
    await updateDoc(ref, updated as Record<string, any>);
    this._financeData.next(updated);
  }

  async removeByCategory(uid: string, category: string): Promise<void> {
    const ref = doc(this.firestore, `users/${uid}/finance/data`);
    const data = this._financeData.value || (await this.getFinanceData(uid));

    // Reverter valores de todas as transações da categoria
    let newSaldo = data.saldo;
    for (const t of data.transacoes) {
      if (t.category === category) {
        if (t.type === 'expense') {
          newSaldo += t.amount;
        } else if (t.type === 'income') {
          newSaldo -= t.amount;
        }
      }
    }

    const updated = {
      ...data,
      saldo: newSaldo,
      transacoes: data.transacoes.filter(t => t.category !== category),
      ultimaAtualizacao: new Date().toISOString(),
    };
    await updateDoc(ref, updated as Record<string, any>);
    this._financeData.next(updated);
  }

  async clearAll(uid: string): Promise<void> {
    const ref = doc(this.firestore, `users/${uid}/finance/data`);
    const updated: FinanceData = {
      saldo: 0,
      renda: 0,
      transacoes: [],
      ultimaAtualizacao: new Date().toISOString(),
    };
    await updateDoc(ref, updated as Record<string, any>);
    this._financeData.next(updated);
  }
}
