import rooms from './vertex/rooms.png'
import orders from './vertex/orders.png'
import checkout from './vertex/checkout.png'
import roomsAr from './vertex/rooms-ar.png'
import ordersAr from './vertex/orders-ar.png'
import checkoutAr from './vertex/checkout-ar.png'

export const vertex = {
  id: 'vertexps',
  name: 'vertexPS',
  cover: { src: rooms, alt: { en: 'Room and table dashboard', ar: 'لوحة الغرف والطاولات' } },
  credit: { en: 'Custom software · PlayStation café', ar: 'برنامج مخصص · مقهى بلايستيشن' },
  description: {
    en: 'One counter, two kinds of orders. Staff can book a room, time a gaming session and add drinks to the same tab. If a guest leaves early, they can pay for their order while everyone else keeps playing.',
    ar: 'من شاشة واحدة، يقدر فريق المقهى يحجز غرفة ويتابع وقت اللعب ويضيف المشروبات على نفس الحساب. ولو حد مشي بدري، يقدر يدفع طلبه من غير ما يوقف اللعب لباقي المجموعة.',
  },
  screens: {
    en: [
      [rooms, 'Rooms'],
      [orders, 'Café orders'],
      [checkout, 'Payment'],
    ],
    ar: [
      [roomsAr, 'الغرف'],
      [ordersAr, 'طلبات المقهى'],
      [checkoutAr, 'الدفع'],
    ],
  },
}
