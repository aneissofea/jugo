export default defineNuxtPlugin({
  name: 'recaptcha',
  async setup() {
    const config = useRuntimeConfig();
    const loaded = ref(false);
    const instances = new Map();
    let scriptPromise = null;

    // Load reCAPTCHA script dynamically
    const loadRecaptcha = () => {
      if (scriptPromise) return scriptPromise;

      scriptPromise = new Promise((resolve, reject) => {
        if (typeof window === 'undefined') return resolve(false);
        if (window.grecaptcha && window.grecaptcha.render) {
          loaded.value = true;
          return resolve(true);
        }

        // Create script element
        const script = document.createElement('script');
        script.src = 'https://www.google.com/recaptcha/api.js?render=explicit';
        script.async = true;
        script.defer = true;

        const handleLoad = () => {
          // Wait for grecaptcha to be fully loaded
          const checkRecaptcha = () => {
            if (window.grecaptcha && window.grecaptcha.render) {
              loaded.value = true;
              resolve(true);
            } else {
              setTimeout(checkRecaptcha, 100);
            }
          };
          checkRecaptcha();
        };

        script.onload = handleLoad;
        script.onerror = (error) => reject(error);

        document.head.appendChild(script);
      });

      return scriptPromise;
    };

    // Initialize reCAPTCHA instance
    const createInstance = async (element, options = {}) => {
      try {
        // Ensure script is loaded
        await loadRecaptcha();

        if (!loaded.value || !window.grecaptcha || !window.grecaptcha.render) {
          throw new Error('reCAPTCHA not loaded yet');
        }

        if (!element) {
          throw new Error('Element is required');
        }

        const elementId = typeof element === 'string' ? element : element.id;
        if (!elementId) {
          element.id = `recaptcha-${Date.now()}-${Math.random()
              .toString(36)
              .slice(2, 9)}`;
        }

        // Remove existing instance if it exists
        if (instances.has(elementId)) {
          window.grecaptcha.reset(instances.get(elementId).widgetId);
          instances.delete(elementId);
        }

        const widgetId = window.grecaptcha.render(element, {
          sitekey: config.public.recaptchaSiteKey,
          theme: options.theme || 'light',
          size: options.size || 'normal',
          callback: options.callback,
          'expired-callback': options.expiredCallback,
          'error-callback': options.errorCallback,
        });

        const instance = {
          widgetId,
          elementId: element.id,
          getResponse: () => window.grecaptcha.getResponse(widgetId),
          reset: () => window.grecaptcha.reset(widgetId),
        };

        instances.set(element.id, instance);
        return instance;
      } catch (error) {
        console.error('Failed to create reCAPTCHA instance:', error);
        return null;
      }
    };

    // Get instance by element ID
    const getInstance = (elementId) => {
      return instances.get(elementId) || null;
    };

    // Remove instance
    const removeInstance = (elementId) => {
      if (instances.has(elementId)) {
        const instance = instances.get(elementId);
        window.grecaptcha.reset(instance.widgetId);
        instances.delete(elementId);
        return true;
      }
      return false;
    };

    return {
      provide: {
        recaptcha: {
          createInstance,
          getInstance,
          removeInstance,
          isLoaded: () => loaded.value,
        },
      },
    };
  },
});