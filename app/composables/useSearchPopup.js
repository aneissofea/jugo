// Global composable for search popup state
export const useSearchPopup = () => {
  const searchVisible = useState('searchVisible', () => false)
  
  const openSearch = () => {
    searchVisible.value = true
  }
  
  const closeSearch = () => {
    searchVisible.value = false
  }
  
  const toggleSearch = () => {
    searchVisible.value = !searchVisible.value
  }
  
  // Set up global keyboard shortcut
  if (import.meta.client && !window.__searchListenerAdded) {
    window.__searchListenerAdded = true
    window.addEventListener('keydown', (event) => {
      if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        openSearch()
      }
    })
  }
  
  return {
    searchVisible: readonly(searchVisible),
    openSearch,
    closeSearch,
    toggleSearch
  }
}