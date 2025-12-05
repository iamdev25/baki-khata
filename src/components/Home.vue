<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>My Accounting</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="refresh">
            <ion-icon :icon="refreshOutline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <!-- Balance Card -->
      <ion-card class="balance-card">
        <ion-card-header>
          <ion-card-subtitle>Current Balance</ion-card-subtitle>
          <ion-card-title :class="balanceClass">
            00
          </ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <div class="balance-details">
            <div class="balance-item credit">
              <ion-icon :icon="arrowUpCircleOutline"></ion-icon>
              <div>
                <div class="label">Credit</div>
                <div class="amount">{{ formatCurrency(store.balance.total_credit) }}</div>
              </div>
            </div>
            <div class="balance-item debit">
              <ion-icon :icon="arrowDownCircleOutline"></ion-icon>
              <div>
                <div class="label">Debit</div>
                <div class="amount">{{ formatCurrency(store.balance.total_debit) }}</div>
              </div>
            </div>
          </div>
        </ion-card-content>
      </ion-card>

      <!-- Quick Actions -->
      <div class="quick-actions">
        <ion-button expand="block" @click="addCredit" color="success">
          <ion-icon slot="start" :icon="addCircleOutline"></ion-icon>
          Add Credit
        </ion-button>
        <ion-button expand="block" @click="addDebit" color="danger">
          <ion-icon slot="start" :icon="removeCircleOutline"></ion-icon>
          Add Debit
        </ion-button>
      </div>

      <!-- Recent Transactions -->
      <ion-card>
        <ion-card-header>
          <ion-card-title>Recent Transactions</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <ion-list v-if="store.recentTransactions.length > 0">
            <ion-item 
              v-for="transaction in store.recentTransactions" 
              :key="transaction.id"
              @click="viewTransaction(transaction)"
              button
            >
              <ion-icon 
                slot="start" 
                :icon="transaction.type === 'credit' ? arrowUpCircleOutline : arrowDownCircleOutline"
                :color="transaction.type === 'credit' ? 'success' : 'danger'"
              ></ion-icon>
              <ion-label>
                <h2>{{ transaction.name }}</h2>
                <p>{{ formatDate(transaction.date) }}</p>
                <p v-if="transaction.category">{{ transaction.category }}</p>
              </ion-label>
              <ion-note 
                slot="end" 
                :color="transaction.type === 'credit' ? 'success' : 'danger'"
              >
                {{ transaction.type === 'credit' ? '+' : '-' }}{{ formatCurrency(transaction.amount) }}
              </ion-note>
            </ion-item>
          </ion-list>
          <div v-else class="empty-state">
            <ion-icon :icon="walletOutline" size="large"></ion-icon>
            <p>No transactions yet</p>
          </div>
        </ion-card-content>
      </ion-card>

      <!-- Floating Action Button -->
      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button @click="addTransaction">
          <ion-icon :icon="add"></ion-icon>
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle, IonCardContent,
  IonList, IonItem, IonLabel, IonNote, IonIcon, IonButton, IonButtons,
  IonFab, IonFabButton, IonRefresher, IonRefresherContent
} from '@ionic/vue';
import {
  arrowUpCircleOutline, arrowDownCircleOutline, add,
  addCircleOutline, removeCircleOutline, refreshOutline, walletOutline
} from 'ionicons/icons';
import { useTransactionStore } from '../stores/TransactionStore';
import { databaseService } from '../services/DatabaseService';


const router = useRouter();
const store = useTransactionStore();

const balanceClass = computed(() => ({
  'balance-positive': store.balance.current_balance > 0,
  'balance-negative': store.balance.current_balance < 0,
  'balance-zero': store.balance.current_balance === 0
}));

onMounted(async () => {
  await databaseService.initialize();
  await store.refresh();
});

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return format(new Date(dateString), 'MMM dd, yyyy');
};

const addTransaction = () => {
  router.push('/add-transaction');
};

const addCredit = () => {
  router.push('/add-transaction?type=credit');
};

const addDebit = () => {
  router.push('/add-transaction?type=debit');
};

const viewTransaction = (transaction: Transaction) => {
  router.push(`/transaction/${transaction.id}`);
};

const refresh = async () => {
  await store.refresh();
};

const handleRefresh = async (event: any) => {
  await store.refresh();
  event.target.complete();
};
</script>

<style scoped>
.balance-card {
  margin: 16px;
}

.balance-card ion-card-title {
  font-size: 2.5rem;
  font-weight: bold;
  margin-top: 8px;
}

.balance-positive {
  color: var(--ion-color-success);
}

.balance-negative {
  color: var(--ion-color-danger);
}

.balance-zero {
  color: var(--ion-color-medium);
}

.balance-details {
  display: flex;
  justify-content: space-around;
  margin-top: 16px;
}

.balance-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.balance-item ion-icon {
  font-size: 32px;
}

.balance-item.credit ion-icon {
  color: var(--ion-color-success);
}

.balance-item.debit ion-icon {
  color: var(--ion-color-danger);
}

.balance-item .label {
  font-size: 0.9rem;
  color: var(--ion-color-medium);
}

.balance-item .amount {
  font-size: 1.1rem;
  font-weight: 600;
}

.quick-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 0 16px;
  margin-bottom: 16px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: var(--ion-color-medium);
}

.empty-state ion-icon {
  font-size: 64px;
  margin-bottom: 16px;
}
</style>