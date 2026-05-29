import { randomUUID } from 'crypto';
import { ICommitmentRepository, ITransactionRepository } from '../../../domain/ports/repositories.ports';
import { Commitment } from '../../../domain/entities/commitment.entity';
import { Transaction } from '../../../domain/entities/transaction.entity';
import { BusinessRuleViolationError } from '../../../domain/errors/domain.errors';

// ── Criar Compromisso ────────────────────────────────────────────────────────
export class CreateCommitmentUseCase {
  constructor(
    private commitmentRepo: ICommitmentRepository
  ) {}

  async execute(data: any) {
    // Se for parcelado, garante que vieram as informações de parcelas
    if (data.type === 'installment' && (!data.currentInstallment || !data.totalInstallments)) {
      throw new BusinessRuleViolationError('Installments', 'Installment commitments require current and total installments');
    }

    const commitment = Commitment.create({
      id: randomUUID(), // Utilizando o gerador nativo do Node.js
      userId: data.userId,
      title: data.title,
      amount: Number(data.amount),
      dueDay: Number(data.dueDay),
      type: data.type,
      currentInstallment: data.currentInstallment ? Number(data.currentInstallment) : null,
      totalInstallments: data.totalInstallments ? Number(data.totalInstallments) : null,
      category: data.category
    });

    await this.commitmentRepo.save(commitment);
    return commitment.toJSON();
  }
}

// ── Listar Compromissos ──────────────────────────────────────────────────────
export class ListCommitmentsUseCase {
  constructor(private commitmentRepo: ICommitmentRepository) {}

  async execute(userId: string) {
    const list = await this.commitmentRepo.findByUserId(userId);
    return list.map(c => c.toJSON());
  }
}

// ── Pagar Compromisso (O Pulo do Gato) ───────────────────────────────────────
export class PayCommitmentUseCase {
  constructor(
    private commitmentRepo: ICommitmentRepository,
    private transactionRepo: ITransactionRepository
  ) {}

  async execute(commitmentId: string, userId: string) {
    const commitment = await this.commitmentRepo.findById(commitmentId);
    
    if (!commitment || commitment.userId !== userId) {
      throw new Error('Compromisso não encontrado');
    }
    if (commitment.status === 'paid') {
      throw new BusinessRuleViolationError('Status', 'Este compromisso já foi pago este mês');
    }

    // 1. Mágica: Cria a transação real
    const descriptionSuffix = commitment.type === 'installment' 
      ? ` (Parcela ${commitment.currentInstallment}/${commitment.totalInstallments})` 
      : ' (Despesa Fixa)';

    const tx = Transaction.create({
      id: randomUUID(), // Utilizando o gerador nativo do Node.js
      userId: userId,
      type: 'expense',
      category: commitment.category,
      amount: commitment.amount,
      description: `Pagamento: ${commitment.title}${descriptionSuffix}`,
      date: new Date()
    });
    
    await this.transactionRepo.save(tx);

    // 2. Atualiza a situação do compromisso para os próximos meses
    if (commitment.type === 'installment') {
      if (commitment.currentInstallment === commitment.totalInstallments) {
        // Se era a última parcela, exclui o compromisso
        await this.commitmentRepo.delete(commitment.id);
        return { message: 'Última parcela paga! Compromisso finalizado.', transaction: tx.toJSON() };
      } else {
        // Avança a parcela
        commitment.advanceInstallment();
        await this.commitmentRepo.update(commitment);
      }
    } else {
      // Se for Fixo, apenas marca como pago
      commitment.markAsPaid();
      await this.commitmentRepo.update(commitment);
    }

    return { message: 'Pagamento registado e abatido do saldo!', transaction: tx.toJSON() };
  }
}

// ── Deletar Compromisso ──────────────────────────────────────────────────────
export class DeleteCommitmentUseCase {
  constructor(private commitmentRepo: ICommitmentRepository) {}

  async execute(commitmentId: string, userId: string) {
    const commitment = await this.commitmentRepo.findById(commitmentId);
    if (!commitment || commitment.userId !== userId) {
      throw new Error('Compromisso não encontrado');
    }
    await this.commitmentRepo.delete(commitmentId);
  }
}