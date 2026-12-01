<template>
  <div>
    <div class="container">
      <form @submit.prevent="submitForm" class="mb-8">
        <div class="mb-6">
          <FormLabel for="Name" required>Name</FormLabel>
          <FormInputText v-model="form.name" name="name" autocomplete="name" :disabled="form.is_processing"
              placeholder="John Doe" required />
        </div>
        <div class="mb-6">
          <FormLabel for="Email" required>Email Address</FormLabel>
          <FormEmail v-model="form.email" name="email" autocomplete="email" :disabled="form.is_processing"
              placeholder="John@email.com" required />
        </div>
        <div class="mb-6">
          <FormLabel for="Subject" required>Subject</FormLabel>
          <FormSelect v-model="form.subject" :options="typeOfEnquiries" :disabled="form.is_processing"
              placeholder="Select an enquiry type" fluid pt:label:class="px-2" />
        </div>
        <div class="mb-6">
          <FormLabel for="Message" required>Message</FormLabel>
          <FormTextarea v-model="form.message" :disabled="form.is_processing"
              placeholder="Leave us a message!" rows="5" required />
        </div>
        <div class="flex space-x-4 mb-6">
          <FormCheckbox v-model="form.agreement" inputId="agreement" name="agreement" :disabled="form.is_processing"
              required/>
          <label for="agreement" class="text-[#3F5251] text-sm">
            By clicking "SEND", I hereby acknowledge.....
          </label>
        </div>
        <div class="mb-6">
          <RecaptchaContainer ref="recaptchaRef" class="my-4"/>
        </div>
        <FormInputError v-if="errorMessage" :message="errorMessage" class="mb-6" />
        <div class="flex justify-end">
          <Button type="submit" label="Submit"
              :loading="form.is_processing || !recaptchaRef?.isReady"/>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import {Button} from 'primevue';
import RecaptchaContainer from '~/components/RecaptchaContainer.vue';

// Shown under the form; a failed send keeps the visitor on the page with
// their input intact so they can retry.
const GENERIC_ERROR = 'Sorry, your message could not be sent. Please try again in a moment.';

// This project's webform on the notify.yunism.my service. Empty in the
// boilerplate: the developer creates the webform there (with its recipients)
// and gives you its name. Never invent one.
const WEBFORM_NAME = '';

// Where test submissions go on local and preview sites. Production sends no
// recipient, so the webform's own configured recipients receive the enquiry.
const TEST_RECIPIENT = 'noreply@webmasters.my';
const isProduction = useRuntimeConfig().public.siteMode === 'production';

const typeOfEnquiries = [
  'General Enquiry',
  'Leasing Enquiry',
  'Promotion Enquiry',
  'Customer Feedback',
  'Careers'];

const recaptchaRef = ref(null);

const errorMessage = ref('');

const router = useRouter();

const form = reactive({
  name: null,
  email: null,
  subject: typeOfEnquiries[0],
  message: null,
  agreement: false,
  is_processing: false,
});

function resetForm() {
  form.name = null;
  form.email = null;
  form.subject = typeOfEnquiries[0];
  form.message = null;
  form.agreement = false;
}

async function submitForm() {
  errorMessage.value = '';
  if (!WEBFORM_NAME) {
    console.warn('ContactForm: WEBFORM_NAME is not set, so nothing was sent (see "Contact form" in CLAUDE.md).');
    errorMessage.value = 'This form is not connected yet. Please contact us by phone or email.';
    return;
  }
  try {
    form.is_processing = true;

    const recaptchaToken = recaptchaRef.value?.getResponse();
    if (!recaptchaToken) {
      errorMessage.value = 'Please complete the reCAPTCHA verification.';
      return;
    }

    const payload = {
      // Testing only, and never sent in production: most webforms in the
      // notify.yunism.my service send to `recipient` INSTEAD of the client's
      // configured address when it is present.
      ...(isProduction ? {} : {recipient: TEST_RECIPIENT}),
      name: form.name,
      email: form.email,
      subject: form.subject,
      message: form.message,
      recaptcha_token: recaptchaToken,
    };

    const response = await fetch(`https://notify.yunism.my/api/webform/${WEBFORM_NAME}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'Authorization': `Bearer 3|t4tqE8hyHqKs8A6l8xM4VDFZmLnpdJRxISIDW0de4e79b97b`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error('Notification error:', response.status, response.statusText);
      // The service may explain the problem (e.g. a validation message);
      // fall back to a generic message when the body isn't JSON.
      const body = await response.json().catch(() => null);
      errorMessage.value = body?.message || GENERIC_ERROR;
      recaptchaRef.value?.reset();
    } else {
      // Also store the submission in Strapi when the site uses Strapi and the
      // contact-submissions collection is set up. The email is already sent,
      // so a storage failure is logged and does not fail the submission.
      if (isContactStorageEnabled()) {
        try {
          await submitContactForm({
            name: form.name,
            email: form.email,
            message: form.message,
          });
        } catch (e) {
          console.error('Error saving to Strapi:', e);
        }
      }

      recaptchaRef.value?.reset();
      resetForm();
      router.push(`/thank-you`);
    }
  } catch (err) {
    console.error('Error sending notification:', err);
    errorMessage.value = GENERIC_ERROR;
  } finally {
    form.is_processing = false;
  }
}
</script>