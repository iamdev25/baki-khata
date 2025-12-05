<template>
    <ion-content>

        <ion-item>
            <ion-input 
                v-model="form.name" 
                label-placement="stacked" 
                label="Name" 
                placeholder="John Doe">
            </ion-input>
        </ion-item>

        <ion-item>
            <ion-input 
                v-model.number="form.amount" 
                type="number" 
                label-placement="stacked" 
                label="Amount (TK)" 
                placeholder="100">
            </ion-input>
        </ion-item>

        <ion-item>
            <ion-select 
                v-model="form.type" 
                label-placement="stacked" 
                label="Loan Type">
                
                <ion-select-option value="debit">Given</ion-select-option>
                <ion-select-option value="credit">Refund</ion-select-option>
            </ion-select>
        </ion-item>

        <ion-button 
            expand="block" 
            size="large" 
            class="mt-1" 
            @click="saveEntry">
            Save
        </ion-button>

        <ion-toast
            :is-open="toastOpen"
            message="Saved successfully"
            duration="1500">
        </ion-toast>

    </ion-content>
</template>

<script setup lang="ts">
import {
    IonContent,
    IonItem,
    IonInput,
    IonButton,
    IonToast,
    IonSelect,
    IonSelectOption,
} from "@ionic/vue";

import { addTransaction } from "@/services/DatabaseService";
import { ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

const form = ref({
    name: "",
    type: "",
    amount: null as number | null,
});

const toastOpen = ref(false);

async function saveEntry() {
    // show toast immediately
    toastOpen.value = true;

    // Run database insert in background
    addTransaction({
        name: form.value.name,
        type: form.value.type,
        amount: Number(form.value.amount)
    })
    .then(() => {
        form.value = { name: "", type: "", amount: 0 };
        router.push('/loan-info');
    })
    .catch(err => console.error("Insert failed", err));
}
</script>
