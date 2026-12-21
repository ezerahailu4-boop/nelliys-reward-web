export interface SeedMenuItem {
  name: string
  category: string
  price: number
  bonusPoints: number
  rewardPoints: number
  description: string
}

const calcPointPrice = (etb: number) => Math.max(500, Math.round(etb / 0.08 / 50) * 50)
const calcBonus = (etb: number) => Math.max(1, Math.round(etb / 33))

export const FULL_MENU_ITEMS: SeedMenuItem[] = [
  // ── BREAKFAST (6) ──────────────────────────────────────────────────────────
  { name: 'Croissant with Egg Sandwich', category: 'Breakfast', price: 600, bonusPoints: calcBonus(600), rewardPoints: calcPointPrice(600), description: 'Croissant with egg sandwich' },
  { name: 'Croissant with Avocado', category: 'Breakfast', price: 500, bonusPoints: calcBonus(500), rewardPoints: calcPointPrice(500), description: 'Croissant with avocado' },
  { name: 'Croissant with Avocado, Bacon & Cheese', category: 'Breakfast', price: 750, bonusPoints: calcBonus(750), rewardPoints: calcPointPrice(750), description: 'Croissant with avocado, bacon & cheese' },
  { name: 'Omelet and Avocado in Flax Bread', category: 'Breakfast', price: 600, bonusPoints: calcBonus(600), rewardPoints: calcPointPrice(600), description: 'Omelet and avocado in flax bread' },
  { name: 'Combo Breakfast', category: 'Breakfast', price: 650, bonusPoints: calcBonus(650), rewardPoints: calcPointPrice(650), description: 'Cous-Cous, Omelet, Avocado, Salad, Chechebsa' },
  { name: 'Chechebsa with Nig-seed Paste & Boiled Egg', category: 'Breakfast', price: 500, bonusPoints: calcBonus(500), rewardPoints: calcPointPrice(500), description: 'Chechebsa with nig-seed paste & boiled egg' },

  // ── WRAPS (5) ──────────────────────────────────────────────────────────────
  { name: "Nelliy's Special Healthy Beef Tef Wrap", category: 'Wraps', price: 900, bonusPoints: calcBonus(900), rewardPoints: calcPointPrice(900), description: 'Herbed teff pita wraps with juicy grilled tenderloin of beef, cheddar cheese, assorted grilled vegetables, herbs and spices tossed in ranch dressing accompanied by oven-roast potatoes or salad' },
  { name: 'Healthy Chicken Wrap', category: 'Wraps', price: 830, bonusPoints: calcBonus(830), rewardPoints: calcPointPrice(830), description: 'Herbed pita wraps with grilled chicken, mozzarella cheese, assorted grilled vegetables, herbs and spices tossed in ranch dressing accompanied by oven-roast potatoes or salad' },
  { name: 'Fish Wrap', category: 'Wraps', price: 730, bonusPoints: calcBonus(730), rewardPoints: calcPointPrice(730), description: 'Herbed pita wraps with grilled fish, mozzarella cheese, assorted grilled vegetables, herbs and spices tossed in guacamole dressing accompanied by oven-roast potatoes or salad' },
  { name: 'Healthy Vegetables Wrap', category: 'Wraps', price: 630, bonusPoints: calcBonus(630), rewardPoints: calcPointPrice(630), description: 'Herbed pita wraps with seasoned assorted grilled vegetables, herbs and spices tossed in guacamole dressing accompanied by oven-roast potatoes or salad' },
  { name: "Chef's Health Choice in the Toast", category: 'Wraps', price: 480, bonusPoints: calcBonus(480), rewardPoints: calcPointPrice(480), description: 'Seasoned fresh avocado with cherry tomatoes and legumes layered on wholegrain bread toast' },

  // ── SANDWICHES (6) ─────────────────────────────────────────────────────────
  { name: "Special Nelliy's Sandwich (good for 2 persons)", category: 'Sandwiches', price: 1500, bonusPoints: calcBonus(1500), rewardPoints: calcPointPrice(1500), description: "Grilled marinated tenderloin of beef, cheddar cheese, beef mortadella, chicken mortadella, kidney beans, sweet corn, black olives, herbs and grilled vegetables tossed in ranch dressing layered on farmer's bread accompanied by oven-roast potatoes" },
  { name: 'Steak & Cheese Sandwich', category: 'Sandwiches', price: 860, bonusPoints: calcBonus(860), rewardPoints: calcPointPrice(860), description: 'Grilled marinated tenderloin of beef, mozzarella cheese, assorted tasty grilled vegetables tossed with ranch sauce and layered on healthy bread of your choice accompanied with crunchy mixed salad' },
  { name: 'Tasty Chicken Sandwich', category: 'Sandwiches', price: 860, bonusPoints: calcBonus(860), rewardPoints: calcPointPrice(860), description: 'Grilled marinated chicken, mozzarella cheese, assorted tasty grilled vegetables tossed with ranch sauce and layered on healthy bread of your choice accompanied with crunchy mixed salad' },
  { name: 'Healthy Tuna Sandwich', category: 'Sandwiches', price: 850, bonusPoints: calcBonus(850), rewardPoints: calcPointPrice(850), description: 'Chunk of tuna, assorted tasty grilled vegetables, kidney beans, sweet corn with guacamole sauce layered on healthy bread of your choice accompanied with oven-roast potatoes' },
  { name: 'Great Club Sandwich', category: 'Sandwiches', price: 830, bonusPoints: calcBonus(830), rewardPoints: calcPointPrice(830), description: 'Stripes of marinated grilled chicken, assorted diced vegetables, boiled egg tossed with ranch dressing layered on slices of white or brown bread toast accompanied with oven-roast potatoes or salad' },
  { name: 'Healthy Cold Sandwich', category: 'Sandwiches', price: 540, bonusPoints: calcBonus(540), rewardPoints: calcPointPrice(540), description: 'Slices of chicken mortadella, beef mortadella, mozzarella cheese with ranch dressing layered on slices of white or brown bread toast accompanied with salad' },

  // ── BURGERS (4) ────────────────────────────────────────────────────────────
  { name: "Nelliy's Super Burger", category: 'Burgers', price: 900, bonusPoints: calcBonus(900), rewardPoints: calcPointPrice(900), description: 'Marinated grilled beef pâté, stripes of grilled tenderloin of beef, cheddar cheese, chicken mortadella and crunchy vegetables layered on fluffy bun with barbecue and ranch sauce accompanied with roast wedges of potatoes' },
  { name: 'Cheese Burger', category: 'Burgers', price: 760, bonusPoints: calcBonus(760), rewardPoints: calcPointPrice(760), description: 'Marinated grilled beef pâté, provolone cheese, crunchy vegetables layered on fluffy bun with mayonnaise sauce accompanied with roast wedges of potatoes' },
  { name: 'Beef Burger', category: 'Burgers', price: 660, bonusPoints: calcBonus(660), rewardPoints: calcPointPrice(660), description: 'Marinated grilled beef pâté, crunchy vegetables layered on fluffy bun with mayonnaise sauce accompanied with roast wedges of potatoes' },
  { name: 'Mini Burger', category: 'Burgers', price: 530, bonusPoints: calcBonus(530), rewardPoints: calcPointPrice(530), description: 'Marinated grilled mini beef pâté, crunchy vegetables layered on fluffy mini bun with mayonnaise sauce accompanied with roast wedges of potatoes' },

  // ── SPAGHETTI & MACARONI (9) ───────────────────────────────────────────────
  { name: 'Spaghetti with Tomato Sauce', category: 'Spaghetti', price: 670, bonusPoints: calcBonus(670), rewardPoints: calcPointPrice(670), description: 'Spaghetti with rich tomato sauce' },
  { name: 'Spaghetti with Beef Stroganoff', category: 'Spaghetti', price: 1200, bonusPoints: calcBonus(1200), rewardPoints: calcPointPrice(1200), description: 'Spaghetti with beef stroganoff' },
  { name: 'Spaghetti with Vegetable', category: 'Spaghetti', price: 670, bonusPoints: calcBonus(670), rewardPoints: calcPointPrice(670), description: 'Spaghetti with assorted vegetables' },
  { name: 'Spaghetti with Bolognese', category: 'Spaghetti', price: 850, bonusPoints: calcBonus(850), rewardPoints: calcPointPrice(850), description: 'Spaghetti with classic bolognese sauce' },
  { name: 'Spaghetti with Tuna', category: 'Spaghetti', price: 850, bonusPoints: calcBonus(850), rewardPoints: calcPointPrice(850), description: 'Spaghetti with seasoned tuna' },
  { name: 'Spaghetti with Chicken', category: 'Spaghetti', price: 860, bonusPoints: calcBonus(860), rewardPoints: calcPointPrice(860), description: 'Spaghetti with grilled chicken' },
  { name: 'Spaghetti with Pesto Sauce', category: 'Spaghetti', price: 750, bonusPoints: calcBonus(750), rewardPoints: calcPointPrice(750), description: 'Spaghetti with aromatic pesto sauce' },
  { name: 'Macaroni with Chicken', category: 'Spaghetti', price: 770, bonusPoints: calcBonus(770), rewardPoints: calcPointPrice(770), description: 'Macaroni with grilled chicken' },
  { name: 'Macaroni with Bolognese', category: 'Spaghetti', price: 760, bonusPoints: calcBonus(760), rewardPoints: calcPointPrice(760), description: 'Macaroni with bolognese sauce' },

  // ── HEALTHY SALADS (5) ─────────────────────────────────────────────────────
  { name: "Nelliy's Special Chicken Salad (good for 2 persons)", category: 'Salads', price: 850, bonusPoints: calcBonus(850), rewardPoints: calcPointPrice(850), description: 'Roast chicken, fresh avocado, crunchy fresh assorted vegetables, cherry tomatoes, brown olives, croutons and soluble fiber-rich legumes tossed with ranch dressing accompanied with teff pita bread and assorted breads' },
  { name: "Nelliy's Special Chicken Salad (Half)", category: 'Salads', price: 570, bonusPoints: calcBonus(570), rewardPoints: calcPointPrice(570), description: 'Half portion: roast chicken, fresh avocado, crunchy fresh assorted vegetables, cherry tomatoes, brown olives, croutons and legumes tossed with ranch dressing with teff pita bread' },
  { name: 'Classic Tuna Salad', category: 'Salads', price: 760, bonusPoints: calcBonus(760), rewardPoints: calcPointPrice(760), description: 'Chunk of tuna, crunchy fresh assorted vegetables and soluble fiber-rich legumes tossed with mustard-vinaigrette dressing accompanied with pita bread and assorted breads' },
  { name: 'Beef Salad', category: 'Salads', price: 730, bonusPoints: calcBonus(730), rewardPoints: calcPointPrice(730), description: 'Seasoned grilled beef, crunchy fresh assorted vegetables, croutons and soluble fiber-rich legumes tossed with ranch dressing accompanied with teff pita bread and assorted breads' },
  { name: 'Spring Salad', category: 'Salads', price: 570, bonusPoints: calcBonus(570), rewardPoints: calcPointPrice(570), description: 'Crunchy fresh assorted vegetables, fresh avocado and soluble fiber-rich legumes tossed with mustard-vinaigrette dressing accompanied with teff pita bread and assorted breads' },

  // ── EXTRAS (9) ─────────────────────────────────────────────────────────────
  { name: 'Extra Egg', category: 'Extras', price: 40, bonusPoints: calcBonus(40), rewardPoints: calcPointPrice(40), description: 'Extra egg' },
  { name: 'Extra Honey', category: 'Extras', price: 45, bonusPoints: calcBonus(45), rewardPoints: calcPointPrice(45), description: 'Extra honey' },
  { name: 'Extra Fruit', category: 'Extras', price: 45, bonusPoints: calcBonus(45), rewardPoints: calcPointPrice(45), description: 'Extra fruit' },
  { name: 'Extra Cheese', category: 'Extras', price: 140, bonusPoints: calcBonus(140), rewardPoints: calcPointPrice(140), description: 'Extra cheese' },
  { name: 'Extra Mayonnaise', category: 'Extras', price: 90, bonusPoints: calcBonus(90), rewardPoints: calcPointPrice(90), description: 'Extra mayonnaise' },
  { name: 'Extra Tuna', category: 'Extras', price: 190, bonusPoints: calcBonus(190), rewardPoints: calcPointPrice(190), description: 'Extra tuna' },
  { name: 'Extra Beef', category: 'Extras', price: 150, bonusPoints: calcBonus(150), rewardPoints: calcPointPrice(150), description: 'Extra beef' },
  { name: 'Extra Chicken', category: 'Extras', price: 220, bonusPoints: calcBonus(220), rewardPoints: calcPointPrice(220), description: 'Extra chicken' },
  { name: 'Extra Fish', category: 'Extras', price: 150, bonusPoints: calcBonus(150), rewardPoints: calcPointPrice(150), description: 'Extra fish' },

  // ── SMOOTHIES (8) ──────────────────────────────────────────────────────────
  { name: "Nelliy's Energy Smoothie", category: 'Smoothies', price: 400, bonusPoints: 0, rewardPoints: calcPointPrice(400), description: 'Avocado, milk, dates, ice, vanilla' },
  { name: 'TAF Energy Flax Health Smoothie', category: 'Smoothies', price: 460, bonusPoints: 0, rewardPoints: calcPointPrice(460), description: 'Sesame, raisin, mango, milk, ice' },
  { name: 'Super Smoothie', category: 'Smoothies', price: 450, bonusPoints: 0, rewardPoints: calcPointPrice(450), description: 'Nig-seed, sesame, flax, milk, honey, ice' },
  { name: 'Healthy Strawberry Smoothie', category: 'Smoothies', price: 450, bonusPoints: 0, rewardPoints: calcPointPrice(450), description: 'Strawberry, milk, honey, vanilla, ice' },
  { name: 'Fasting Strawberry Smoothie', category: 'Smoothies', price: 400, bonusPoints: 0, rewardPoints: calcPointPrice(400), description: 'Strawberry, dates, honey, peanut butter, ice' },
  { name: 'Yummy Peanuts Smoothie', category: 'Smoothies', price: 430, bonusPoints: 0, rewardPoints: calcPointPrice(430), description: 'Peanut butter, banana, milk, honey, vanilla, ice' },
  { name: 'Yogurt Smoothie', category: 'Smoothies', price: 400, bonusPoints: 0, rewardPoints: calcPointPrice(400), description: 'Mango, yogurt, milk, honey, vanilla, ice' },
  { name: 'Frappuccino (in your favorite flavor)', category: 'Smoothies', price: 400, bonusPoints: 0, rewardPoints: calcPointPrice(400), description: 'Ice cream of your flavor and milk' },

  // ── FRESH FRUIT JUICES (13) ────────────────────────────────────────────────
  { name: 'Watermelon Juice', category: 'Juices', price: 400, bonusPoints: 0, rewardPoints: calcPointPrice(400), description: 'Fresh watermelon juice' },
  { name: 'Pineapple Juice', category: 'Juices', price: 400, bonusPoints: 0, rewardPoints: calcPointPrice(400), description: 'Fresh pineapple juice' },
  { name: 'Orange Juice', category: 'Juices', price: 530, bonusPoints: 0, rewardPoints: calcPointPrice(530), description: 'Fresh orange juice' },
  { name: 'Carrot Juice', category: 'Juices', price: 400, bonusPoints: 0, rewardPoints: calcPointPrice(400), description: 'Fresh carrot juice' },
  { name: 'Cucumber Juice', category: 'Juices', price: 295, bonusPoints: 0, rewardPoints: calcPointPrice(295), description: 'Fresh cucumber juice' },
  { name: 'Beetroot Juice', category: 'Juices', price: 249, bonusPoints: 0, rewardPoints: calcPointPrice(249), description: 'Fresh beetroot juice' },
  { name: 'Avocado Juice', category: 'Juices', price: 430, bonusPoints: 0, rewardPoints: calcPointPrice(430), description: 'Fresh avocado juice' },
  { name: 'Mango Juice', category: 'Juices', price: 450, bonusPoints: 0, rewardPoints: calcPointPrice(450), description: 'Fresh mango juice' },
  { name: 'Strawberry Juice', category: 'Juices', price: 430, bonusPoints: 0, rewardPoints: calcPointPrice(430), description: 'Fresh strawberry juice' },
  { name: 'Papaya Juice', category: 'Juices', price: 400, bonusPoints: 0, rewardPoints: calcPointPrice(400), description: 'Fresh papaya juice' },
  { name: 'Banana Juice', category: 'Juices', price: 330, bonusPoints: 0, rewardPoints: calcPointPrice(330), description: 'Fresh banana juice' },
  { name: 'Mixed Juice', category: 'Juices', price: 400, bonusPoints: 0, rewardPoints: calcPointPrice(400), description: 'Fresh mixed fruit juice' },
  { name: 'Mojito (in your favorite flavor)', category: 'Juices', price: 450, bonusPoints: 0, rewardPoints: calcPointPrice(450), description: 'Refreshing mojito in your favorite flavor' },

  // ── VIENNOISERIE (9) ───────────────────────────────────────────────────────
  { name: 'Croissant', category: 'Viennoiserie', price: 250, bonusPoints: 0, rewardPoints: calcPointPrice(250), description: 'Freshly baked butter croissant' },
  { name: 'Cheese Croissant', category: 'Viennoiserie', price: 300, bonusPoints: 0, rewardPoints: calcPointPrice(300), description: 'Flaky croissant filled with cheese' },
  { name: 'Pain au Chocolat', category: 'Viennoiserie', price: 300, bonusPoints: 0, rewardPoints: calcPointPrice(300), description: 'French chocolate-filled flaky pastry' },
  { name: 'Pain aux Raisins (France)', category: 'Viennoiserie', price: 300, bonusPoints: 0, rewardPoints: calcPointPrice(300), description: 'Classic French swirl pastry with raisins' },
  { name: 'Brioche (France)', category: 'Viennoiserie', price: 330, bonusPoints: 0, rewardPoints: calcPointPrice(330), description: 'Rich, tender French brioche' },
  { name: 'Kouign-amann (France)', category: 'Viennoiserie', price: 249, bonusPoints: 0, rewardPoints: calcPointPrice(249), description: 'Caramelized laminated Breton pastry' },
  { name: 'Franzbrötchen (Germany)', category: 'Viennoiserie', price: 249, bonusPoints: 0, rewardPoints: calcPointPrice(249), description: 'German cinnamon-sugar laminated pastry' },
  { name: 'Danish Pastry (Wienerbrød – Denmark)', category: 'Viennoiserie', price: 300, bonusPoints: 0, rewardPoints: calcPointPrice(300), description: 'Traditional Danish layered pastry' },
  { name: 'Rogal świętomarciński (Poland)', category: 'Viennoiserie', price: 300, bonusPoints: 0, rewardPoints: calcPointPrice(300), description: "Polish St. Martin's croissant" },

  // ── PASTRIES, TARTS, PUDDINGS & ICE-CREAM (25) ─────────────────────────────
  { name: 'Millefeuille (Napoleon Pastry)', category: 'Pastries', price: 330, bonusPoints: 0, rewardPoints: calcPointPrice(330), description: 'Layered puff pastry with rich cream' },
  { name: 'Appeltaart (Netherlands)', category: 'Pastries', price: 200, bonusPoints: 0, rewardPoints: calcPointPrice(200), description: 'Traditional Dutch apple tart' },
  { name: 'Tarte Tatin (France)', category: 'Pastries', price: 160, bonusPoints: 0, rewardPoints: calcPointPrice(160), description: 'Classic French upside-down caramelized apple tart' },
  { name: 'Tarte Normande (France)', category: 'Pastries', price: 160, bonusPoints: 0, rewardPoints: calcPointPrice(160), description: 'Normandy-style apple tart' },
  { name: 'Pastafrola (Argentina)', category: 'Pastries', price: 200, bonusPoints: 0, rewardPoints: calcPointPrice(200), description: 'Argentine lattice jam tart' },
  { name: 'Treacle Tart (England)', category: 'Pastries', price: 200, bonusPoints: 0, rewardPoints: calcPointPrice(200), description: 'Traditional English treacle tart' },
  { name: 'Pastiera (Italy)', category: 'Pastries', price: 200, bonusPoints: 0, rewardPoints: calcPointPrice(200), description: 'Classic Italian ricotta wheat tart' },
  { name: 'Waffles (Greece)', category: 'Pastries', price: 290, bonusPoints: 0, rewardPoints: calcPointPrice(290), description: 'Golden Greek-style waffles' },
  { name: 'Spicy Chocolate', category: 'Pastries', price: 300, bonusPoints: 0, rewardPoints: calcPointPrice(300), description: 'Rich spiced chocolate pastry' },
  { name: 'Banana Muesli Cake (Switzerland)', category: 'Pastries', price: 200, bonusPoints: 0, rewardPoints: calcPointPrice(200), description: 'Swiss banana muesli cake' },
  { name: 'Ice-Cream (chocolate, vanilla, strawberry, coffee)', category: 'Pastries', price: 149, bonusPoints: 0, rewardPoints: calcPointPrice(149), description: 'Choice of chocolate, vanilla, strawberry, or coffee' },
  { name: 'Coffee Cake with Coffee Syrup', category: 'Pastries', price: 200, bonusPoints: 0, rewardPoints: calcPointPrice(200), description: 'Coffee cake drizzled with coffee syrup' },
  { name: 'Carrot Cake with Caramel Syrup', category: 'Pastries', price: 160, bonusPoints: 0, rewardPoints: calcPointPrice(160), description: 'Carrot cake drizzled with caramel syrup' },
  { name: 'English Cake with Chocolate Syrup', category: 'Pastries', price: 260, bonusPoints: 0, rewardPoints: calcPointPrice(260), description: 'English cake drizzled with chocolate syrup' },
  { name: 'Triple Chocolate', category: 'Pastries', price: 430, bonusPoints: 0, rewardPoints: calcPointPrice(430), description: 'Decadent triple chocolate cake' },
  { name: 'Teff Marble Cake with Custard Syrup', category: 'Pastries', price: 220, bonusPoints: 0, rewardPoints: calcPointPrice(220), description: 'Teff marble cake with custard syrup' },
  { name: 'Brownie with Vanilla or Strawberry Syrup', category: 'Pastries', price: 330, bonusPoints: 0, rewardPoints: calcPointPrice(330), description: 'Rich brownie topped with vanilla or strawberry syrup' },
  { name: 'Lemon Cake', category: 'Pastries', price: 160, bonusPoints: 0, rewardPoints: calcPointPrice(160), description: 'Zesty lemon cake slice' },
  { name: 'Cheese Cake', category: 'Pastries', price: 300, bonusPoints: 0, rewardPoints: calcPointPrice(300), description: 'Creamy cheesecake slice' },
  { name: 'Coffee Tart Cake', category: 'Pastries', price: 200, bonusPoints: 0, rewardPoints: calcPointPrice(200), description: 'Coffee-infused tart cake' },
  { name: 'Assorted Cookies (1KG)', category: 'Pastries', price: 950, bonusPoints: 0, rewardPoints: calcPointPrice(950), description: '1 KG box of assorted cookies' },
  { name: 'Assorted Cookies (0.5KG)', category: 'Pastries', price: 550, bonusPoints: 0, rewardPoints: calcPointPrice(550), description: '0.5 KG box of assorted cookies' },
  { name: 'Fasting Cookies (1KG)', category: 'Pastries', price: 800, bonusPoints: 0, rewardPoints: calcPointPrice(800), description: '1 KG box of fasting cookies' },
  { name: 'Royal Chocolate', category: 'Pastries', price: 150, bonusPoints: 0, rewardPoints: calcPointPrice(150), description: 'Royal chocolate treat' },
  { name: 'Mousse Cake', category: 'Pastries', price: 470, bonusPoints: 0, rewardPoints: calcPointPrice(470), description: 'Smooth mousse cake slice' },

  // ── COFFEE (32) ────────────────────────────────────────────────────────────
  { name: "Nelliy's Special Latte", category: 'Coffee', price: 395, bonusPoints: 0, rewardPoints: calcPointPrice(395), description: "Nelliy's signature specialty latte" },
  { name: 'Siphon Coffee (for 2 persons)', category: 'Coffee', price: 330, bonusPoints: 0, rewardPoints: calcPointPrice(330), description: 'Specialty siphon-brewed coffee for 2' },
  { name: 'French Press (for 2 persons)', category: 'Coffee', price: 330, bonusPoints: 0, rewardPoints: calcPointPrice(330), description: 'Full-bodied French press coffee for 2' },
  { name: 'Chemex Coffee (for 2 persons)', category: 'Coffee', price: 330, bonusPoints: 0, rewardPoints: calcPointPrice(330), description: 'Clean pour-over Chemex coffee for 2' },
  { name: 'V-60 Coffee (for 2 persons)', category: 'Coffee', price: 330, bonusPoints: 0, rewardPoints: calcPointPrice(330), description: 'Hand-poured V-60 specialty coffee for 2' },
  { name: 'Filter Coffee Single', category: 'Coffee', price: 150, bonusPoints: 0, rewardPoints: calcPointPrice(150), description: 'Single pour-over filter coffee' },
  { name: 'Double Filter Coffee', category: 'Coffee', price: 195, bonusPoints: 0, rewardPoints: calcPointPrice(195), description: 'Double pour-over filter coffee' },
  { name: 'Iced Caramel Latte', category: 'Coffee', price: 370, bonusPoints: 0, rewardPoints: calcPointPrice(370), description: 'Chilled espresso, milk, caramel and ice' },
  { name: 'Iced Vanilla Latte', category: 'Coffee', price: 350, bonusPoints: 0, rewardPoints: calcPointPrice(350), description: 'Chilled espresso, milk, vanilla and ice' },
  { name: 'Iced Mocha Latte', category: 'Coffee', price: 349, bonusPoints: 0, rewardPoints: calcPointPrice(349), description: 'Chilled espresso, cocoa, milk and ice' },
  { name: 'Iced Latte', category: 'Coffee', price: 320, bonusPoints: 0, rewardPoints: calcPointPrice(320), description: 'Chilled espresso served over ice and cold milk' },
  { name: 'Iced Americano Coffee', category: 'Coffee', price: 200, bonusPoints: 0, rewardPoints: calcPointPrice(200), description: 'Espresso over chilled water and ice' },
  { name: 'Fasting Iced Caramel Latte', category: 'Coffee', price: 350, bonusPoints: 0, rewardPoints: calcPointPrice(350), description: 'Plant-based iced caramel latte' },
  { name: 'Caramel Latte', category: 'Coffee', price: 295, bonusPoints: 0, rewardPoints: calcPointPrice(295), description: 'Espresso, steamed milk and caramel syrup' },
  { name: 'Vanilla Latte', category: 'Coffee', price: 295, bonusPoints: 0, rewardPoints: calcPointPrice(295), description: 'Espresso, steamed milk and vanilla syrup' },
  { name: 'Mocha Latte', category: 'Coffee', price: 349, bonusPoints: 0, rewardPoints: calcPointPrice(349), description: 'Espresso blended with rich cocoa and steamed milk' },
  { name: 'Hot Chocolate', category: 'Coffee', price: 295, bonusPoints: 0, rewardPoints: calcPointPrice(295), description: 'Rich, velvety hot chocolate' },
  { name: 'Caffe Latte', category: 'Coffee', price: 250, bonusPoints: 0, rewardPoints: calcPointPrice(250), description: 'Smooth espresso with creamy steamed milk' },
  { name: 'Cappuccino with Cacao Powder', category: 'Coffee', price: 295, bonusPoints: 0, rewardPoints: calcPointPrice(295), description: 'Balanced cappuccino dusted with cacao powder' },
  { name: 'Hot Milk', category: 'Coffee', price: 190, bonusPoints: 0, rewardPoints: calcPointPrice(190), description: 'Warm steamed milk' },
  { name: 'Macchiato Single', category: 'Coffee', price: 180, bonusPoints: 0, rewardPoints: calcPointPrice(180), description: 'Single espresso topped with steamed milk foam' },
  { name: 'Double Macchiato', category: 'Coffee', price: 230, bonusPoints: 0, rewardPoints: calcPointPrice(230), description: 'Double espresso topped with steamed milk foam' },
  { name: 'Fasting Macchiato', category: 'Coffee', price: 260, bonusPoints: 0, rewardPoints: calcPointPrice(260), description: 'Fasting macchiato' },
  { name: 'Espresso', category: 'Coffee', price: 150, bonusPoints: 0, rewardPoints: calcPointPrice(150), description: 'Rich & bold single-origin Ethiopian espresso shot' },
  { name: 'Ristretto', category: 'Coffee', price: 150, bonusPoints: 0, rewardPoints: calcPointPrice(150), description: 'Short, concentrated espresso shot' },
  { name: 'Espresso Double', category: 'Coffee', price: 180, bonusPoints: 0, rewardPoints: calcPointPrice(180), description: 'Double shot of single-origin Ethiopian espresso' },
  { name: 'Coffee', category: 'Coffee', price: 120, bonusPoints: 0, rewardPoints: calcPointPrice(120), description: 'Classic brewed coffee' },
  { name: 'Muyi Ginger Coffee', category: 'Coffee', price: 140, bonusPoints: 0, rewardPoints: calcPointPrice(140), description: 'Aromatic Ethiopian ginger coffee' },
  { name: 'Affogato Coffee', category: 'Coffee', price: 495, bonusPoints: 0, rewardPoints: calcPointPrice(495), description: 'Hot espresso poured over ice cream' },
  { name: 'Traditional Ethiopian Coffee', category: 'Coffee', price: 100, bonusPoints: 0, rewardPoints: calcPointPrice(100), description: 'Authentic Ethiopian jebena coffee' },
  { name: 'Roast Coffee (1KG)', category: 'Coffee', price: 3000, bonusPoints: 0, rewardPoints: calcPointPrice(3000), description: '1 KG freshly roasted Ethiopian coffee beans' },
  { name: 'Roast Coffee (0.5KG)', category: 'Coffee', price: 1600, bonusPoints: 0, rewardPoints: calcPointPrice(1600), description: '0.5 KG freshly roasted Ethiopian coffee beans' },

  // ── TEA (9) ────────────────────────────────────────────────────────────────
  { name: 'Black Tea', category: 'Tea', price: 100, bonusPoints: 0, rewardPoints: calcPointPrice(100), description: 'Classic black tea' },
  { name: 'Flavored Tea', category: 'Tea', price: 120, bonusPoints: 0, rewardPoints: calcPointPrice(120), description: 'Aromatic flavored tea' },
  { name: 'Tea with Fresh Ginger', category: 'Tea', price: 95, bonusPoints: 0, rewardPoints: calcPointPrice(95), description: 'Hot tea infused with fresh ginger' },
  { name: 'Special Tea', category: 'Tea', price: 290, bonusPoints: 0, rewardPoints: calcPointPrice(290), description: "Nelliy's special spiced tea" },
  { name: 'Ginger Tea Special (tea, coffee, ginger, honey)', category: 'Tea', price: 225, bonusPoints: 0, rewardPoints: calcPointPrice(225), description: 'Tea, coffee, ginger and honey blend' },
  { name: 'Chai Latte', category: 'Tea', price: 200, bonusPoints: 0, rewardPoints: calcPointPrice(200), description: 'Spiced chai tea with steamed milk' },
  { name: 'Tea Corretto (tea, ouzo)', category: 'Tea', price: 160, bonusPoints: 0, rewardPoints: calcPointPrice(160), description: 'Tea accented with ouzo' },
  { name: 'Iced Tea', category: 'Tea', price: 140, bonusPoints: 0, rewardPoints: calcPointPrice(140), description: 'Chilled refreshing iced tea' },
  { name: 'Tea with Coffee', category: 'Tea', price: 160, bonusPoints: 0, rewardPoints: calcPointPrice(160), description: 'Signature tea and coffee blend (Spris)' },

  // ── SODAS, MINERAL WATER & REFRESHMENTS (4) ────────────────────────────────
  { name: 'Soft Drinks', category: 'Drinks', price: 100, bonusPoints: 0, rewardPoints: calcPointPrice(100), description: 'Chilled assorted soft drinks' },
  { name: 'Ambo (Mineral Water with Gas)', category: 'Drinks', price: 100, bonusPoints: 0, rewardPoints: calcPointPrice(100), description: 'Ethiopian sparkling mineral water' },
  { name: 'Mineral Water with no Gas (0.5L)', category: 'Drinks', price: 80, bonusPoints: 0, rewardPoints: calcPointPrice(80), description: 'Still mineral water (0.5L)' },
  { name: 'Mineral Water with no Gas (1.0L)', category: 'Drinks', price: 100, bonusPoints: 0, rewardPoints: calcPointPrice(100), description: 'Still mineral water (1.0L)' },
]
