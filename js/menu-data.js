/* Menu, prices and restaurant details sourced from Milano Pizza — Mile End. */
window.MILANO = {
  restaurant: {
    name: "Milano Pizza — Mile End",
    address: "8 Grove Road, Mile End, London E3 5AX",
    phone: "0208 980 1777",
    phoneHref: "+442089801777",
    hours: "Monday – Sunday, 12pm – 4am",
    deliveryEta: "45–60 min",
    collectionEta: "15 min",
    rating: 4.7,
    reviews: 9468
  },

  extras: {
    toppings: [
      { id: "extra-cheese", name: "Extra cheese", price: 1.00 },
      { id: "pepperoni", name: "Extra pepperoni", price: 1.50 },
      { id: "mushroom", name: "Extra mushroom", price: 0.75 },
      { id: "olives", name: "Extra olives", price: 0.75 },
      { id: "jalapenos", name: "Extra jalapeños", price: 0.75 },
      { id: "ham", name: "Extra ham", price: 1.25 },
      { id: "chicken", name: "Extra chicken", price: 1.75 },
      { id: "pineapple", name: "Extra pineapple", price: 0.75 }
    ]
  },

  categories: [
    {
      id: "deals",
      name: "Deals",
      icon: "tag",
      blurb: "Limited-time bundles and late-night savings.",
      items: [
        { id: "deal-meal-for-two", name: "Meal For Two", desc: "Any large pizza, chips, garlic bread and a bottle of drink", price: 22.99, priceDelivery: 22.99, priceCollection: 22.99, img: "site-1656681703-meal-deal.jpg", tags: ["Best value", "Bundle"] },
        { id: "deal-family-feast", name: "Family Feast", desc: "Two large pizzas, chips, onion rings and a bottle of drink", price: 37.99, priceDelivery: 37.99, priceCollection: 37.99, img: "", tags: ["Feeds four", "Save more"] },
        { id: "deal-late-night", name: "Late Night Combo", desc: "Medium pizza, chips, garlic bread and a can of soft drink", price: 14.99, priceDelivery: 14.99, priceCollection: 14.99, img: "", tags: ["Late night", "Popular"] }
      ]
    },
    {
      id: "pizza",
      name: "Pizza",
      icon: "pizza",
      blurb: "Hand-stretched bases, loaded edges and proper toppings.",
      items: [
        { id: "margherita", name: "Margherita", desc: "Mozzarella cheese and tomato sauce", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1745494997-margherita.jpg" },
        { id: "turkey-ham-mushroom", name: "Turkey Ham & Mushroom", desc: "Turkey ham and mushroom", price: 3.50, priceDelivery: 3.50, priceCollection: 3.50, img: "" },
        { id: "hawaiian", name: "Hawaiian", desc: "Turkey ham and pineapple", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1657313170-pizza_hawaiana.jpg" },
        { id: "beef-eater", name: "Beef Eater", desc: "Red onion, mushroom, spicy beef", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1640473974-Spicy-All-Meat-Pizza.jpg", tags: ["Spicy"] },
        { id: "classic-pizza", name: "Classic", desc: "Turkey bacon, mushroom, fresh tomato", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1585944515-IMG_0014.jpg" },
        { id: "pizza-napoli", name: "Pizza Napoli", desc: "Capers, anchovies, mushroom", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1586036807-PizzaNapoli.jpg" },
        { id: "meatball", name: "Meatball", desc: "BBQ sauce, green pepper, red onion, meatballs", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1637846210-Meatball-Fury-Pizza.jpg" },
        { id: "bbq-chicken-pizza", name: "BBQ Chicken", desc: "BBQ chicken, fresh tomato, green pepper, red onion, BBQ sauce", price: 3.50, priceDelivery: 3.50, priceCollection: 3.50, img: "" },
        { id: "bbq-pizza", name: "BBQ Pizza", desc: "BBQ sauce, turkey ham, mushroom, red onion, green pepper", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1585943871-DSC_7262.jpg" },
        { id: "pepperoni-plus", name: "Pepperoni Plus", desc: "Double pepperoni, double cheese", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1585947006-meat_feast_1.jpg" },
        { id: "pepperoni-hot", name: "Pepperoni Hot", desc: "Pepperoni, green chillies, turkey bacon, tandoori chicken", price: 3.50, priceDelivery: 3.50, priceCollection: 3.50, img: "", tags: ["Spicy"] },
        { id: "chinese-chicken", name: "Chinese Chicken", desc: "Chinese chicken, mushroom, green pepper, sweetcorn", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1641672747-All-Chicken-Pizza.jpg" },
        { id: "spicy-chicken-mix", name: "Spicy Chicken Mix", desc: "Tandoori chicken, Mexican chicken, green pepper, jalapenos", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1586107116-tasty-chicken_1.jpg", tags: ["Spicy"] },
        { id: "tandoori-chicken", name: "Tandoori Chicken", desc: "Tandoori chicken, onion, mushroom, green chilli, green pepper", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1636821147-All-Chicken-Pizza.jpg", tags: ["Spicy"] },
        { id: "chicken-trio", name: "Chicken Trio", desc: "BBQ chicken, Chinese chicken, plain chicken", price: 3.50, priceDelivery: 3.50, priceCollection: 3.50, img: "" },
        { id: "chicken-special", name: "Chicken Special", desc: "Red onion, mushroom, tandoori chicken, green pepper", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1641337939-Al-Funghi.jpg" },
        { id: "seafood-pizza", name: "Seafood", desc: "Anchovies, tuna, prawns, fresh tomato & black olives", price: 3.50, priceDelivery: 3.50, priceCollection: 3.50, img: "" },
        { id: "mexican-hot", name: "Mexican Hot", desc: "Pepperoni, spicy beef, onion, green pepper, Mexican chicken, jalapeno", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1585944515-IMG_0014.jpg", tags: ["Spicy"] },
        { id: "vegetarian-pizza", name: "Vegetarian", desc: "Red onion, mushroom, green peppers, sweetcorn", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1586152267-vegetarian.jpg", tags: ["Veggie"] },
        { id: "amigo", name: "Amigo", desc: "Green pepper, onion, fresh chilli, spicy beef, pepperoni", price: 3.50, priceDelivery: 3.50, priceCollection: 3.50, img: "", tags: ["Spicy"] },
        { id: "vegetarian-hot", name: "Vegetarian Hot", desc: "Red onion, green pepper, mushroom, jalapeno chillies", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1586152267-vegetarian.jpg", tags: ["Veggie", "Spicy"] },
        { id: "american-hot", name: "American Hot", desc: "Pepperoni, jalapeno pepper, onion, green pepper", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1640474000-American-Hot.jpg", tags: ["Spicy"] },
        { id: "vegetarian-deluxe", name: "Vegetarian Deluxe", desc: "Red onion, spinach, fresh tomatoes, black olives", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1586152267-vegetarian.jpg", tags: ["Veggie"] },
        { id: "indiano", name: "Indiano", desc: "Tandoori chicken, chillies, onion, fresh tomatoes", price: 3.50, priceDelivery: 3.50, priceCollection: 3.50, img: "", tags: ["Spicy"] },
        { id: "vegetarian-classic", name: "Vegetarian Classic", desc: "Onion, mushrooms, green pepper, fresh tomatoes, asparagus", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1586152267-vegetarian.jpg", tags: ["Veggie"] },
        { id: "doner-pizza", name: "Doner Pizza", desc: "Doner meat, mushroom, onion, green pepper", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1586107605-ono-special-2-small.jpg" },
        { id: "meat-feast", name: "Meat Feast", desc: "Pepperoni, salami, beef, turkey ham", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1585943871-DSC_7262.jpg" },
        { id: "chefs-special", name: "Chef's Special", desc: "Turkey ham, green pepper, pepperoni, spicy beef, mushroom, red onion", price: 3.50, priceDelivery: 3.50, priceCollection: 3.50, img: "" },
        { id: "sweet-delight", name: "Sweet Delight", desc: "Turkey ham, mushroom, pineapple, sweetcorn", price: 3.50, priceDelivery: 3.50, priceCollection: 3.50, img: "" },
        { id: "milano-special-pizza", name: "Milano Special", desc: "Beef, black olives, tandoori chicken, green pepper & sweetcorn", price: 3.50, priceDelivery: 3.50, priceCollection: 3.50, img: "" },
        { id: "create-your-own", name: "Create Your Own", desc: "Any 4 toppings of your choice", price: 11.99, priceDelivery: 11.99, priceCollection: 6.99, img: "site-1638382774-Homemade-pizza.jpg" }
      ]
    },
    {
      id: "burgers",
      name: "Burgers",
      icon: "burger",
      blurb: "Stacked, sauced and ready to get messy.",
      items: [
        { id: "fillet-fish-burger", name: "Fillet Fish Burger", desc: "Crispy fillet fish burger", price: 3.99, priceDelivery: 3.99, priceCollection: 3.99, img: "site-1608714716-KingG-Fish-B.jpg" },
        { id: "quarter-pounder", name: "Quarter Pounder Burger", desc: "With cheese", price: 4.99, priceDelivery: 4.99, priceCollection: 3.99, img: "site-1649775030-Quarter-Pounder-Burger.png" },
        { id: "half-pounder", name: "Half Pounder Burger", desc: "With cheese", price: 4.99, priceDelivery: 4.99, priceCollection: 4.99, img: "" },
        { id: "vegetable-burger", name: "Vegetable Burger", desc: "Veggie burger with fresh salad", price: 3.99, priceDelivery: 3.99, priceCollection: 3.99, img: "site-1643560222-Veggie-Burger.jpg", tags: ["Veggie"] },
        { id: "classic-chicken-burger", name: "Classic Chicken Burger", desc: "Classic chicken burger", price: 3.99, priceDelivery: 3.99, priceCollection: 3.99, img: "site-1649775368-chicken-burger.png" }
      ]
    },
    {
      id: "sides",
      name: "Side Orders",
      icon: "fries",
      blurb: "The supporting cast that always steals the show.",
      items: [
        { id: "garlic-bread", name: "Garlic Bread", desc: "Freshly baked garlic bread", price: 2.99, priceDelivery: 2.99, priceCollection: 2.50, img: "site-1542390413-shutterstock_142418746.jpg", tags: ["Veggie"] },
        { id: "garlic-bread-cheese", name: "Garlic Bread with Cheese", desc: "Garlic bread topped with melted cheese", price: 3.99, priceDelivery: 3.99, priceCollection: 3.50, img: "site-1583582007-79.jpg", tags: ["Veggie"] },
        { id: "garlic-pizza-bread", name: "Garlic Pizza Bread", desc: "Pizza-style garlic bread", price: 5.99, priceDelivery: 5.99, priceCollection: 3.50, img: "site-1636154159-Garlic-Pizza-Bread-with-Cheese.jpg", tags: ["Veggie"] },
        { id: "chips", name: "Chips", desc: "Golden chips", price: 2.50, priceDelivery: 2.50, priceCollection: 1.99, img: "site-1572274481-IMG_1731.jpg", tags: ["Veggie"] },
        { id: "cheesy-chips", name: "Cheesy Chips", desc: "Chips loaded with melted cheese", price: 3.99, priceDelivery: 3.99, priceCollection: 3.99, img: "", tags: ["Veggie"] },
        { id: "potato-skin-cheese", name: "Potato Skin with Cheese", desc: "Potato skins loaded with cheese", price: 5.49, priceDelivery: 5.49, priceCollection: 4.99, img: "", tags: ["Veggie"] },
        { id: "potato-spirals", name: "Potato Spirals", desc: "Crispy spiral-cut potatoes", price: 3.50, priceDelivery: 3.50, priceCollection: 3.50, img: "", tags: ["Veggie"] },
        { id: "onion-rings", name: "Onion Rings", desc: "Golden battered onion rings", price: 3.50, priceDelivery: 3.50, priceCollection: 3.99, img: "site-1542391370-food-1061.jpg", tags: ["Veggie"] },
        { id: "potato-wedges", name: "Potato Wedges", desc: "Seasoned potato wedges", price: 4.99, priceDelivery: 4.99, priceCollection: 3.50, img: "site-1583582123-85.jpg", tags: ["Veggie"] },
        { id: "jalapeno-cream-cheese", name: "Jalapeno Pepper & Cream Cheese", desc: "Cream cheese and jalapeno bites", price: 3.99, priceDelivery: 3.99, priceCollection: 3.99, img: "site-1640800442-jalapeno-poppers-1-1.jpg", tags: ["Veggie", "Spicy"] },
        { id: "mozzarella-sticks", name: "Breaded Mozzarella Sticks", desc: "Golden breaded mozzarella", price: 3.99, priceDelivery: 3.99, priceCollection: 3.99, img: "site-1649774930-Mozzarella-Stick.png", tags: ["Veggie"] },
        { id: "chicken-popcorn", name: "Chicken Popcorn", desc: "Bite-sized crispy chicken", price: 3.99, priceDelivery: 3.99, priceCollection: 3.99, img: "" },
        { id: "chicken-strips", name: "Chicken Strips", desc: "Crispy chicken strips", price: 4.50, priceDelivery: 4.50, priceCollection: 3.99, img: "site-1583582247-89.jpg" },
        { id: "chicken-dippers", name: "Chicken Dippers", desc: "Crispy chicken dippers", price: 4.50, priceDelivery: 4.50, priceCollection: 3.99, img: "site-1638396630-Chicken-dipper.png" },
        { id: "chicken-nuggets", name: "Chicken Nuggets", desc: "Golden chicken nuggets", price: 4.50, priceDelivery: 4.50, priceCollection: 3.99, img: "site-1632412708-Chicken-Nuggets.jpg" },
        { id: "chicken-combo", name: "Chicken Combo", desc: "Potato wedges and 5pcs chicken strips", price: 4.99, priceDelivery: 4.99, priceCollection: 4.99, img: "" },
        { id: "hot-spicy-wings", name: "Hot & Spicy Wings", desc: "Wings with a proper kick", price: 4.99, priceDelivery: 4.99, priceCollection: 3.99, img: "site-1542390893-food-1051.jpg", tags: ["Spicy"] },
        { id: "bbq-wings", name: "BBQ Wings", desc: "Sticky BBQ-glazed wings", price: 4.99, priceDelivery: 4.99, priceCollection: 3.99, img: "site-1632401777-BBQ-Chicken-Wings.jpg" },
        { id: "corn-on-the-cob", name: "Corn on the Cob", desc: "Sweet corn on the cob", price: 2.99, priceDelivery: 2.99, priceCollection: 1.99, img: "site-1586148976-corn-on-the-cob.jpg", tags: ["Veggie"] },
        { id: "garlic-mushroom", name: "Garlic Mushroom", desc: "Garlicky sautéed mushrooms", price: 3.99, priceDelivery: 3.99, priceCollection: 3.99, img: "", tags: ["Veggie"] }
      ]
    },
    {
      id: "mexican-sides",
      name: "Mexican Sides",
      icon: "sparkle",
      blurb: "Nachos, salsa, cheese and a little heat.",
      items: [
        { id: "nachos", name: "Nachos", desc: "Tortilla chips topped with salsa sauce, mozzarella and jalapeno", price: 3.99, priceDelivery: 3.99, priceCollection: 3.99, img: "site-1532261431-nachos_2_1--1-.jpg", tags: ["Veggie", "Spicy"] },
        { id: "nachos-beef", name: "Nachos with Beef", desc: "Tortilla chips topped with salsa sauce, mozzarella & jalapeno", price: 3.99, priceDelivery: 3.99, priceCollection: 3.99, img: "", tags: ["Spicy"] },
        { id: "nachos-chicken", name: "Nachos with Chicken", desc: "Tortilla chips topped with salsa sauce, mozzarella & jalapeno", price: 3.99, priceDelivery: 3.99, priceCollection: 3.99, img: "", tags: ["Spicy"] }
      ]
    },
    {
      id: "pasta",
      name: "Pastas",
      icon: "pasta",
      blurb: "Comfort in a bowl, finished under the grill.",
      items: [
        { id: "meat-lasagne", name: "Meat Lasagne", desc: "Layers of pasta, rich meat sauce and cheese", price: 5.99, priceDelivery: 5.99, priceCollection: 5.99, img: "" },
        { id: "spaghetti-bolognese", name: "Spaghetti Bolognese", desc: "Spaghetti with a hearty bolognese sauce", price: 6.99, priceDelivery: 6.99, priceCollection: 5.99, img: "site-1540943950-spaghe-bolog_7.jpg" },
        { id: "chicken-mushroom-pasta", name: "Chicken & Mushroom Pasta", desc: "Creamy chicken and mushroom pasta", price: 6.99, priceDelivery: 6.99, priceCollection: 5.99, img: "site-1636674665-one-pot-chicken-mushroom-pasta.jpg" },
        { id: "vegetarian-lasagne", name: "Vegetarian Lasagne", desc: "Vegetarian lasagne with melted cheese", price: 5.99, priceDelivery: 5.99, priceCollection: 5.99, img: "", tags: ["Veggie"] }
      ]
    },
    {
      id: "fish-chips",
      name: "Fish & Chips",
      icon: "fish",
      blurb: "Proper chip-shop energy, late-night hours.",
      items: [
        { id: "cod-and-chips", name: "Cod and Chips", desc: "Battered cod with chips. Some fish may contain bones.", price: 12.99, priceDelivery: 12.99, priceCollection: 12.99, img: "" }
      ]
    },
    {
      id: "pies",
      name: "Pies",
      icon: "pie",
      blurb: "Golden pastry, proper fillings.",
      items: [
        { id: "chicken-mushroom-pie", name: "Chicken Mushroom Pie", desc: "Chicken and mushroom in golden pastry", price: 3.99, priceDelivery: 3.99, priceCollection: 3.99, img: "" },
        { id: "mince-beef-onion-pie", name: "Mince Beef Onion Pie", desc: "Mince beef and onion in golden pastry", price: 3.99, priceDelivery: 3.99, priceCollection: 3.99, img: "" },
        { id: "steak-kidney-pie", name: "Steak and Kidney Pie", desc: "Steak and kidney in golden pastry", price: 3.99, priceDelivery: 3.99, priceCollection: 3.99, img: "" }
      ]
    },
    {
      id: "dips",
      name: "Dips",
      icon: "drop",
      blurb: "A little pot of the good stuff.",
      items: [
        { id: "bbq-sauce", name: "BBQ Sauce", desc: "Smoky barbecue dip", price: 0.80, priceDelivery: 0.80, priceCollection: 0.80, img: "", tags: ["Veggie"] },
        { id: "chilli-sauce", name: "Chilli Sauce", desc: "A kick of chilli", price: 0.80, priceDelivery: 0.80, priceCollection: 0.80, img: "", tags: ["Veggie", "Spicy"] },
        { id: "garlic-herb", name: "Garlic & Herb", desc: "Creamy garlic and herb dip", price: 0.80, priceDelivery: 0.80, priceCollection: 0.80, img: "", tags: ["Veggie"] },
        { id: "garlic-mayo", name: "Garlic & Mayonnaise", desc: "Garlic mayonnaise dip", price: 0.80, priceDelivery: 0.80, priceCollection: 0.80, img: "", tags: ["Veggie"] },
        { id: "sour-cream-chives", name: "Sour Cream & Chives", desc: "Cool sour cream and chive dip", price: 0.80, priceDelivery: 0.80, priceCollection: 0.80, img: "", tags: ["Veggie"] },
        { id: "tomato-sauce", name: "Tomato Sauce", desc: "Classic tomato dip", price: 0.80, priceDelivery: 0.80, priceCollection: 0.80, img: "", tags: ["Veggie"] }
      ]
    },
    {
      id: "salads",
      name: "Salads",
      icon: "salad",
      blurb: "A fresh little something on the side.",
      items: [
        { id: "coleslaw", name: "Coleslaw", desc: "Crunchy coleslaw", price: 2.99, priceDelivery: 2.99, priceCollection: 2.99, img: "site-1562602176-Coleslaw.jpg", tags: ["Veggie"] }
      ]
    },
    {
      id: "desserts",
      name: "Desserts",
      icon: "dessert",
      blurb: "Save room. You'll want to.",
      items: [
        { id: "strawberry-cheesecake", name: "Strawberry Cheesecake", desc: "Creamy strawberry cheesecake", price: 2.99, priceDelivery: 2.99, priceCollection: 2.99, img: "site-1540944144-strawberry_cheescake_26.jpg", tags: ["Veggie"] },
        { id: "chocolate-fudge-cake", name: "Chocolate Fudge Cake", desc: "Rich chocolate fudge cake", price: 2.99, priceDelivery: 2.99, priceCollection: 2.99, img: "site-1649775322-Chocolate-Fudge-Cake.png", tags: ["Veggie"] },
        { id: "mini-doughnuts", name: "Mini Doughnuts", desc: "Sweet mini doughnuts", price: 2.99, priceDelivery: 2.99, priceCollection: 2.99, img: "", tags: ["Veggie"] },
        { id: "profiteroles", name: "Profiteroles with Chocolate Sauce", desc: "Profiteroles finished with chocolate sauce", price: 2.99, priceDelivery: 2.99, priceCollection: 2.99, img: "", tags: ["Veggie"] }
      ]
    },
    {
      id: "ice-cream",
      name: "Ice Cream",
      icon: "dessert",
      blurb: "Ben & Jerry's, straight from the freezer.",
      items: [
        { id: "ben-caramel", name: "Ben & Jerry's — Caramel Chew Chew", desc: "Caramel ice cream with caramel swirls and chocolatey chunks", price: 6.50, priceDelivery: 6.50, priceCollection: 4.99, img: "site-1636153691-Ben-and-Jerrys---Caramel-Chew-Chew.jpg", tags: ["Veggie"] },
        { id: "ben-brownie", name: "Ben & Jerry's — Chocolate Fudge Brownie", desc: "Chocolate ice cream with fudge brownies", price: 6.50, priceDelivery: 6.50, priceCollection: 4.99, img: "site-1656681951-Ben-and-Jerrys---Chocolate-Fudge-Brownie.jpg", tags: ["Veggie"] },
        { id: "ben-cookie", name: "Ben & Jerry's — Cookie Dough", desc: "Vanilla ice cream with chocolatey chunks and cookie dough", price: 6.50, priceDelivery: 6.50, priceCollection: 4.99, img: "site-1636153700-Ben-and-Jerrys---Cookie-Dough.jpg", tags: ["Veggie"] }
      ]
    },
    {
      id: "drinks",
      name: "Drinks",
      icon: "drink",
      blurb: "Cold cans and bottles to wash it all down.",
      items: [
        { id: "coke", name: "Coke", desc: "Classic Coca-Cola", price: 1.49, priceDelivery: 1.49, priceCollection: 1.20, img: "site-1649773472-coke.jpeg", tags: ["Veggie"] },
        { id: "coke-zero", name: "Coke Zero", desc: "Coca-Cola Zero Sugar", price: 1.49, priceDelivery: 1.49, priceCollection: 1.20, img: "site-1649773528-cokezero.png", tags: ["Veggie"] },
        { id: "diet-coke", name: "Diet Coke", desc: "Diet Coca-Cola", price: 1.49, priceDelivery: 1.49, priceCollection: 1.20, img: "site-1650407671-dietcoke.jpg", tags: ["Veggie"] },
        { id: "pepsi", name: "Pepsi", desc: "Pepsi cola", price: 1.49, priceDelivery: 1.49, priceCollection: 1.20, img: "site-1650063051-pepsi.jpg", tags: ["Veggie"] },
        { id: "diet-pepsi", name: "Diet Pepsi", desc: "Diet Pepsi cola", price: 2.99, priceDelivery: 2.99, priceCollection: 2.99, img: "site-1649773445-diet-pepsi-640x640.jpeg", tags: ["Veggie"] },
        { id: "tango", name: "Tango", desc: "Tango orange", price: 1.49, priceDelivery: 1.49, priceCollection: 1.20, img: "site-1649776293-tango.jpg", tags: ["Veggie"] },
        { id: "7up", name: "7UP", desc: "7UP lemon-lime", price: 1.49, priceDelivery: 1.49, priceCollection: 1.20, img: "site-1649773601-7up.png", tags: ["Veggie"] },
        { id: "orange-mirinda", name: "Orange Mirinda", desc: "Orange Mirinda", price: 1.49, priceDelivery: 1.49, priceCollection: 1.20, img: "site-1654372328-Mirinda-Orange.png", tags: ["Veggie"] },
        { id: "strawberry-mirinda", name: "Strawberry Mirinda", desc: "Strawberry Mirinda", price: 1.49, priceDelivery: 1.49, priceCollection: 1.20, img: "site-1663240717-Mirinda-Strawberry.png", tags: ["Veggie"] },
        { id: "fanta", name: "Fanta", desc: "Fanta orange", price: 1.49, priceDelivery: 1.49, priceCollection: 1.20, img: "site-1649773576-fanta.jpeg", tags: ["Veggie"] },
        { id: "mineral-water", name: "Mineral Water", desc: "Bottle of mineral water", price: 2.99, priceDelivery: 2.99, priceCollection: 2.99, img: "site-1520812962-water_1.jpg", tags: ["Veggie"] },
        { id: "dr-pepper", name: "Dr. Pepper", desc: "Dr. Pepper", price: 1.20, priceDelivery: 1.20, priceCollection: 1.20, img: "site-1789316788-drpeper.png", tags: ["Veggie"] },
        { id: "bottle-water", name: "Bottle of Water", desc: "Bottle of water", price: 1.20, priceDelivery: 1.20, priceCollection: 1.20, img: "", tags: ["Veggie"] }
      ]
    },
    {
      id: "meal-deals",
      name: "Meal Deals",
      icon: "box",
      blurb: "Pizza, sides and a drink — sorted.",
      items: [
        { id: "meal-for-1", name: "Meal For 1", desc: "Any 10\" medium pizza, chips, garlic bread (4pcs), 1 can of soft drink", price: 16.99, priceDelivery: 16.99, priceCollection: 16.99, img: "site-1656681703-meal-deal.jpg" },
        { id: "meal-for-2", name: "Meal For 2", desc: "Any 12\" large pizza, chips, garlic bread (4pcs), 1 bottle of soft drink", price: 22.99, priceDelivery: 22.99, priceCollection: 22.99, img: "site-1656681703-meal-deal.jpg" },
        { id: "meal-for-3", name: "Meal For 3", desc: "Any 15\" super pizza, chips, 4pcs garlic bread, 1 bottle of drink", price: 25.49, priceDelivery: 25.49, priceCollection: 25.49, img: "site-1656681703-meal-deal.jpg" },
        { id: "meal-for-4", name: "Meal For 4", desc: "Any 18\" massive pizza, chips, 10pcs onion rings, 1 bottle of drink", price: 29.99, priceDelivery: 29.99, priceCollection: 29.99, img: "site-1656681703-meal-deal.jpg" },
        { id: "milano-special-1", name: "Milano Special 1", desc: "Any 2x 10\" medium pizzas, chips, 4pcs garlic bread, 1 bottle of drink", price: 28.99, priceDelivery: 28.99, priceCollection: 28.99, img: "site-1656681703-meal-deal.jpg" },
        { id: "milano-special-2", name: "Milano Special 2", desc: "Any 2x 12\" large pizzas, chips, 4pcs garlic bread, 1 bottle of drink", price: 37.99, priceDelivery: 37.99, priceCollection: 37.99, img: "site-1656681703-meal-deal.jpg" },
        { id: "milano-special-3", name: "Milano Special 3", desc: "Any 2x 15\" super pizzas, chips, 4pcs garlic bread, 1 bottle of drink", price: 43.99, priceDelivery: 43.99, priceCollection: 43.99, img: "site-1656681703-meal-deal.jpg" },
        { id: "milano-special-4", name: "Milano Special 4", desc: "Any 2x 18\" massive pizzas, onion rings (10pcs), chips, 1 bottle of soft drink", price: 48.99, priceDelivery: 48.99, priceCollection: 48.99, img: "site-1656681703-meal-deal.jpg" },
        { id: "ice-cream-lover", name: "Ice Cream Lover", desc: "1x 12\" large pizza, chips, garlic bread (4pcs), Ben & Jerry's ice cream", price: 25.99, priceDelivery: 25.99, priceCollection: 25.99, img: "site-1661172489-meal-deal.jpg" },
        { id: "combo-pizza-meal", name: "Combo Pizza Meal", desc: "Any 12\" large pizza, jalapeno cream cheese (2pcs), breaded mozzarella sticks (2pcs), chicken nuggets (4pcs), bottle of drink", price: 21.99, priceDelivery: 21.99, priceCollection: 21.99, img: "site-1656681703-meal-deal.jpg" },
        { id: "stuffed-crust-meal", name: "Stuffed Crust Meal", desc: "Stuffed crust 12\" large pizza, 4pcs garlic bread, chips, 1 bottle of drink", price: 24.99, priceDelivery: 24.99, priceCollection: 24.99, img: "site-1656681703-meal-deal.jpg" },
        { id: "jumbo-platter", name: "Jumbo Platter", desc: "3pcs jalapeno cream cheese, 6pcs onion rings, 3pcs breaded mozzarella sticks, 3pcs chicken nuggets, 3 chicken strips, potato spiral + chocolate fudge cake with a choice of 3 dips", price: 15.99, priceDelivery: 15.99, priceCollection: 15.99, img: "site-1666972261-maryyy.png" }
      ]
    },
    {
      id: "triple-special",
      name: "Triple Special",
      icon: "pizza",
      blurb: "Three pizzas. One very good decision.",
      items: [
        { id: "triple-medium", name: "Any 3 Medium Pizza", desc: "Three 10\" medium pizzas", price: 42.99, priceDelivery: 42.99, priceCollection: 30.99, img: "site-1642721847-Triple-pizza.jpg" },
        { id: "triple-large", name: "Any 3 Large Pizza", desc: "Three 12\" large pizzas", price: 48.49, priceDelivery: 48.49, priceCollection: 34.49, img: "site-1641668628-Triple-pizza.jpg" },
        { id: "triple-super", name: "Any 3 Super Pizza", desc: "Three 15\" super pizzas", price: 58.99, priceDelivery: 58.99, priceCollection: 38.99, img: "site-1642721859-Triple-pizza.jpg" },
        { id: "triple-massive", name: "Any 3 Massive Pizza", desc: "Three 18\" massive pizzas", price: 62.99, priceDelivery: 62.99, priceCollection: 42.99, img: "site-1636158933-unnamed--1-.jpg" }
      ]
    }
  ],

};
