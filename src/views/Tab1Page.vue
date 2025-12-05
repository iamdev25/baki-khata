<template>
    <ion-page>
        <ion-header>
            <ion-toolbar>
                <ion-title>Tab 1</ion-title>
            </ion-toolbar>
        </ion-header>

        <ion-content :fullscreen="true">

            <div id="container">
                <ion-card>
                    <ion-card-header>
                        <ion-card-title>Recent Transactions</ion-card-title>
                    </ion-card-header>

                    <ion-card-content>

                        <ion-list v-if="items.length > 0">
                            <ion-item 
                                v-for="transaction in items" 
                                :key="transaction.id"
                            >
                                <ion-icon
                                    slot="start"
                                    :icon="transaction.type === 'credit' ? arrowUpCircleOutline : arrowDownCircleOutline"
                                    :color="transaction.type === 'credit' ? 'success' : 'danger'"
                                />

                                <ion-label>
                                    <h2>{{ transaction.name }}</h2>
                                    <p>{{ transaction.amount }}</p>
                                </ion-label>

                                <ion-note 
                                    slot="end"
                                    :color="transaction.type === 'credit' ? 'success' : 'danger'"
                                >
                                    Some note
                                </ion-note>
                            </ion-item>
                        </ion-list>

                        <div v-else class="empty-state">
                            <ion-icon :icon="walletOutline" size="large"></ion-icon>
                            <p>No transactions yet</p>
                        </div>

                    </ion-card-content>
                </ion-card>
            </div>

        </ion-content>
    </ion-page>
</template>

<script setup lang="ts">
import { 
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent,
  IonList, IonItem, IonLabel, IonNote, IonIcon
} from "@ionic/vue";

import { ref, onMounted } from "vue";
import { getTransactions } from "@/services/DatabaseService";
import { initDB } from "@/services/DatabaseService";

import {
  arrowUpCircleOutline,
  arrowDownCircleOutline,
  walletOutline
} from "ionicons/icons";

const items = ref<any[]>([]);

onMounted(async () => {
    initDB();
  items.value = await getTransactions();

});
</script>

<style>
.empty-state {
  text-align: center;
  padding: 20px;
  opacity: 0.7;
}
</style>
