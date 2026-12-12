<script setup lang="ts">
import { IconCheck, IconEye, IconEyeOff } from '@tabler/icons-vue'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BrandMark from '@/components/BrandMark.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { isValidEmail, safeRedirect } from '@/lib/rules'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const error = ref('')

function submit() {
  if (!auth.login(email.value, password.value)) {
    error.value = 'Saisissez une adresse e-mail valide et un mot de passe d’au moins 8 caractères.'
    return
  }
  router.replace(safeRedirect(route.query.redirect))
}

const steps = [
  'Connectez-vous à votre espace',
  'Identifiez le patient par badge RFID',
  'Consultez ses constantes',
]
const field = 'h-12 rounded-xl border-transparent bg-muted px-4'
</script>

<template>
  <div class="grid min-h-svh place-items-center bg-background sm:p-6">
    <div
      class="grid min-h-svh w-full max-w-5xl grid-cols-1 bg-card p-2 sm:min-h-[42rem] sm:rounded-3xl sm:border lg:grid-cols-[1.15fr_1fr]"
    >
      <aside
        class="bg-brand-mesh hidden flex-col justify-between rounded-2xl p-8 text-white lg:flex"
      >
        <p class="font-heading text-lg font-bold">MediLab IoT</p>
        <div>
          <p class="w-fit rounded-full bg-white/15 px-4 py-1.5 text-sm">Espace soignant</p>
          <p class="mt-4 font-heading text-4xl font-bold">Suivez vos patients</p>
          <p class="mt-2 text-white/90">Trois étapes pour démarrer la télésurveillance.</p>
          <ol class="mt-6 grid grid-cols-3 gap-3">
            <li
              v-for="(step, i) in steps"
              :key="step"
              class="flex min-h-32 flex-col justify-between gap-4 rounded-2xl p-3 text-sm"
              :class="i === 0 ? 'bg-white text-brand-deep' : 'bg-white/10 text-white'"
              :aria-current="i === 0 ? 'step' : undefined"
            >
              <span
                class="grid size-7 place-items-center rounded-full text-xs font-semibold"
                :class="i === 0 ? 'bg-brand-mid text-white' : 'bg-white/20'"
              >
                {{ i + 1 }}
              </span>
              <span class="font-medium">{{ step }}</span>
            </li>
          </ol>
        </div>
      </aside>

      <main class="relative flex items-center justify-center px-5 py-16 sm:px-10">
        <div class="absolute top-3 right-3"><ThemeToggle /></div>
        <div class="w-full max-w-sm space-y-6">
          <BrandMark class="justify-center lg:hidden" />
          <h1 class="text-center text-3xl font-bold">Connexion</h1>

          <form class="space-y-5" novalidate @submit.prevent="submit">
            <Alert v-if="error" id="login-error" variant="danger">
              <AlertDescription>{{ error }}</AlertDescription>
            </Alert>
            <div class="space-y-2">
              <Label for="email">Adresse e-mail</Label>
              <div class="relative">
                <Input
                  id="email"
                  v-model="email"
                  type="email"
                  name="email"
                  autocomplete="username"
                  placeholder="prenom.nom@clinique.fr"
                  :class="[field, 'pr-11']"
                  :aria-describedby="error ? 'login-error' : undefined"
                  required
                />
                <IconCheck
                  v-if="isValidEmail(email)"
                  class="absolute top-1/2 right-4 size-5 -translate-y-1/2 text-success-solid"
                  aria-hidden="true"
                />
              </div>
            </div>
            <div class="space-y-2">
              <Label for="password">Mot de passe</Label>
              <div class="relative">
                <Input
                  id="password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  name="password"
                  autocomplete="current-password"
                  :class="[field, 'pr-12']"
                  aria-describedby="password-rule"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  class="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground"
                  aria-label="Afficher le mot de passe"
                  :aria-pressed="showPassword"
                  @click="showPassword = !showPassword"
                >
                  <IconEyeOff v-if="showPassword" />
                  <IconEye v-else />
                </Button>
              </div>
              <p id="password-rule" class="text-xs text-muted-foreground">Au moins 8 caractères.</p>
            </div>
            <Button type="submit" class="h-12 w-full rounded-xl text-base">Se connecter</Button>
          </form>

          <p class="text-center text-xs text-muted-foreground">
            Pas encore de compte ? Contactez votre administrateur.
          </p>
          <p class="text-center text-xs text-muted-foreground">
            Mode démonstration : toute adresse e-mail avec un mot de passe de 8 caractères ouvre
            l’application. N’utilisez pas votre vrai mot de passe.
          </p>
        </div>
      </main>
    </div>
  </div>
</template>
