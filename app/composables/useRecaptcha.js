export const useRecaptcha = (options = {}) => {
  const { $recaptcha } = useNuxtApp()
  const instance = ref(null)
  const error = ref(null)
  const isInitializing = ref(false)

  const initialize = async (element, callbacks = {}) => {
    if (isInitializing.value) return false
    if (!element) {
      throw new Error('Element is required')
    }

    isInitializing.value = true
    error.value = null

    try {
      instance.value = await $recaptcha.createInstance(element, {
        theme: options.theme,
        size: options.size,
        callback: (token) => {
          callbacks.onSuccess?.(token)
        },
        expiredCallback: () => {
          callbacks.onExpired?.()
        },
        errorCallback: (err) => {
          error.value = err
          callbacks.onError?.(err)
        }
      })

      if (!instance.value) {
        throw new Error('Failed to create reCAPTCHA instance')
      }

      return true
    } catch (err) {
      error.value = err
      console.error('reCAPTCHA initialization error:', err)
      return false
    } finally {
      isInitializing.value = false
    }
  }

  const getResponse = () => {
    return instance.value?.getResponse() || ''
  }

  const reset = () => {
    instance.value?.reset()
  }

  onUnmounted(() => {
    if (instance.value) {
      $recaptcha.removeInstance(instance.value.elementId)
    }
  })

  return {
    initialize,
    getResponse,
    reset,
    error,
    isReady: computed(() => instance.value !== null && !isInitializing.value)
  }
}