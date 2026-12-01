import { register } from 'swiper/element/bundle'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import 'swiper/css/effect-creative'

export default defineNuxtPlugin(() => {
  // Register Swiper custom elements
  register()
})
