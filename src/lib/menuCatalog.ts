export interface SeedMenuItem {
  name: string
  category: string
  price: number
  bonusPoints: number
  rewardPoints: number
  description: string
}

const calcPointPrice = (etb: number) => Math.max(500, Math.round(etb / 0.08 / 50) * 50)

export const FULL_MENU_ITEMS: SeedMenuItem[] = [
  // COFFEE & HOT DRINKS
  { name: 'Espresso', category: 'Coffee', price: 80, bonusPoints: 0, rewardPoints: 1000, description: 'Rich & bold single-origin Ethiopian espresso shot' },
  { name: 'Macchiato', category: 'Coffee', price: 100, bonusPoints: 0, rewardPoints: 1250, description: 'Double espresso topped with velvety steamed milk foam' },
  { name: 'Cappuccino', category: 'Coffee', price: 120, bonusPoints: 0, rewardPoints: 1500, description: 'Balanced espresso, steamed milk, and thick microfoam' },
  { name: 'Caffe Latte', category: 'Coffee', price: 150, bonusPoints: 0, rewardPoints: 1800, description: 'Smooth double espresso with creamy steamed milk' },
  { name: 'Americano', category: 'Coffee', price: 95, bonusPoints: 0, rewardPoints: 1200, description: 'Espresso pulled over hot filtered water' },
  { name: 'Cafe Mocha', category: 'Coffee', price: 165, bonusPoints: 0, rewardPoints: 2050, description: 'Espresso blended with rich Ethiopian cocoa and steamed milk' },
  // COLD DRINKS & TEA
  { name: 'Iced Latte', category: 'Drinks', price: 160, bonusPoints: 0, rewardPoints: 2000, description: 'Chilled espresso served over ice and cold milk' },
  { name: 'Cold Brew', category: 'Drinks', price: 145, bonusPoints: 0, rewardPoints: 1800, description: '18-hour slow-steeped Ethiopian cold brew coffee' },
  { name: 'Spiced Ethiopian Tea', category: 'Tea', price: 75, bonusPoints: 0, rewardPoints: 950, description: 'Aromatic black tea infused with cinnamon and cardamom' },
  { name: 'Fresh Seasonal Juice', category: 'Drinks', price: 130, bonusPoints: 0, rewardPoints: 1650, description: 'Freshly pressed mango, papaya, or avocado blend' },
  // PASTRIES
  { name: 'Butter Croissant', category: 'Pastries', price: 100, bonusPoints: 0, rewardPoints: 1200, description: 'Flaky, golden-baked French-style butter croissant' },
  { name: 'Slice of Cake', category: 'Pastries', price: 200, bonusPoints: 0, rewardPoints: 2500, description: 'Freshly baked daily signature cake slice' },
  // BREAKFAST
  { name: 'Croissant with Egg Sandwich', category: 'Breakfast', price: 495, bonusPoints: 15, rewardPoints: calcPointPrice(495), description: 'Croissant with egg sandwich' },
  { name: 'Croissant with Avocado', category: 'Breakfast', price: 395, bonusPoints: 12, rewardPoints: calcPointPrice(395), description: 'Croissant with avocado' },
  { name: 'Croissant with Avocado, Bacon & Cheese', category: 'Breakfast', price: 549, bonusPoints: 17, rewardPoints: calcPointPrice(549), description: 'Croissant with avocado, bacon and cheese' },
  { name: 'Omelet and Avocado in Flax Bread', category: 'Breakfast', price: 449, bonusPoints: 14, rewardPoints: calcPointPrice(449), description: 'Omelet and avocado in flax bread' },
  { name: 'Combo Breakfast', category: 'Breakfast', price: 495, bonusPoints: 15, rewardPoints: calcPointPrice(495), description: 'Cous-Cous, Omelet, Avocado, Salad, Chechebsa' },
  { name: 'Chechebsa with Nig-seed Paste & Boiled Egg', category: 'Breakfast', price: 495, bonusPoints: 15, rewardPoints: calcPointPrice(495), description: 'Chechebsa with nig-seed paste and boiled egg' },
  // WRAPS
  { name: "Nelliy's Special Healthy Beef Tef Wrap", category: 'Wraps', price: 749, bonusPoints: 22, rewardPoints: calcPointPrice(749), description: 'Herbed teff pita wraps with grilled tenderloin of beef, cheddar cheese, assorted grilled vegetables' },
  { name: 'Healthy Chicken Wrap', category: 'Wraps', price: 650, bonusPoints: 20, rewardPoints: calcPointPrice(650), description: 'Herbed pita wraps with grilled chicken, mozzarella cheese, assorted grilled vegetables' },
  { name: 'Fish Wrap', category: 'Wraps', price: 595, bonusPoints: 18, rewardPoints: calcPointPrice(595), description: 'Herbed pita wraps with grilled fish, mozzarella cheese, assorted grilled vegetables' },
  { name: 'Healthy Vegetables Wrap', category: 'Wraps', price: 449, bonusPoints: 14, rewardPoints: calcPointPrice(449), description: 'Herbed pita wraps with seasoned assorted grilled vegetables' },
  { name: "Chef's Health Choice in the Toast", category: 'Wraps', price: 395, bonusPoints: 12, rewardPoints: calcPointPrice(395), description: 'Seasoned fresh avocado with cherry tomatoes and legumes on wholegrain bread toast' },
  // SANDWICHES
  { name: "Special Nelliy's Sandwich (good for 2 persons)", category: 'Sandwiches', price: 1400, bonusPoints: 40, rewardPoints: calcPointPrice(1400), description: 'Grilled marinated tenderloin of beef, cheddar cheese, beef mortadella, chicken mortadella (good for 2)' },
  { name: 'Steak & Cheese Sandwich', category: 'Sandwiches', price: 649, bonusPoints: 20, rewardPoints: calcPointPrice(649), description: 'Grilled marinated tenderloin of beef, mozzarella cheese, assorted grilled vegetables' },
  { name: 'Tasty Chicken Sandwich', category: 'Sandwiches', price: 649, bonusPoints: 20, rewardPoints: calcPointPrice(649), description: 'Grilled marinated chicken, mozzarella cheese, assorted grilled vegetables' },
  { name: 'Healthy Tuna Sandwich', category: 'Sandwiches', price: 750, bonusPoints: 22, rewardPoints: calcPointPrice(750), description: 'Chunk of tuna, assorted grilled vegetables, kidney beans, sweet corn with guacamole sauce' },
  { name: 'Great Club Sandwich', category: 'Sandwiches', price: 700, bonusPoints: 21, rewardPoints: calcPointPrice(700), description: 'Stripes of marinated grilled chicken, assorted diced vegetables, boiled egg with ranch dressing' },
  { name: 'Healthy Cold Sandwich', category: 'Sandwiches', price: 449, bonusPoints: 14, rewardPoints: calcPointPrice(449), description: 'Slices of chicken mortadella, beef mortadella, mozzarella cheese with ranch dressing' },
  // BURGERS
  { name: "Nelliy's Super Burger", category: 'Burgers', price: 695, bonusPoints: 21, rewardPoints: calcPointPrice(695), description: 'Marinated grilled beef pate, stripes of grilled tenderloin, cheddar cheese, chicken mortadella' },
  { name: 'Cheese Burger', category: 'Burgers', price: 595, bonusPoints: 18, rewardPoints: calcPointPrice(595), description: 'Marinated grilled beef pate, provolone cheese, crunchy vegetables on fluffy bun' },
  { name: 'Beef Burger', category: 'Burgers', price: 449, bonusPoints: 14, rewardPoints: calcPointPrice(449), description: 'Marinated grilled beef pate, crunchy vegetables on fluffy bun with mayonnaise sauce' },
  { name: 'Mini Burger', category: 'Burgers', price: 395, bonusPoints: 12, rewardPoints: calcPointPrice(395), description: 'Marinated grilled mini beef pate, crunchy vegetables on fluffy mini bun' },
  // EXTRAS
  { name: 'Extra Egg', category: 'Extras', price: 40, bonusPoints: 2, rewardPoints: 500, description: 'Extra egg' },
  { name: 'Extra Honey', category: 'Extras', price: 45, bonusPoints: 2, rewardPoints: 550, description: 'Extra honey' },
  { name: 'Extra Fruit', category: 'Extras', price: 45, bonusPoints: 2, rewardPoints: 550, description: 'Extra fruit' },
  { name: 'Extra Cheese', category: 'Extras', price: 140, bonusPoints: 4, rewardPoints: 1750, description: 'Extra cheese' },
  { name: 'Extra Mayonnaise', category: 'Extras', price: 90, bonusPoints: 3, rewardPoints: 1150, description: 'Extra mayonnaise' },
  { name: 'Extra Tuna', category: 'Extras', price: 190, bonusPoints: 6, rewardPoints: 2400, description: 'Extra tuna' },
  { name: 'Extra Beef', category: 'Extras', price: 150, bonusPoints: 5, rewardPoints: 1900, description: 'Extra beef' },
  { name: 'Extra Chicken', category: 'Extras', price: 150, bonusPoints: 5, rewardPoints: 1900, description: 'Extra chicken' },
  { name: 'Extra Fish', category: 'Extras', price: 150, bonusPoints: 5, rewardPoints: 1900, description: 'Extra fish' },
]
