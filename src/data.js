export const BUSINESS = {
  name: "Luberto's Bakery & Deli",
  shortName: "Luberto's",
  tagline: 'Bakery, Deli, Italian Specialties',
  address: '5477 Durham Rd, Pipersville, PA 18947',
  addressShort: '5477 Durham Rd, Pipersville, PA',
  phoneDisplay: '(215) 766-2744',
  phoneHref: 'tel:+12157662744',
  smsHref: 'sms:+12157662744',
  email: 'lubertospipersville@gmail.com',
  mapsUrl: 'https://goo.gl/maps/o152d638PVTf6VMp7',
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=5477+Durham+Rd,+Pipersville,+PA+18947',
  // Coordinates from the business's Google Maps location link.
  coordinates: { lat: 40.3972901, lng: -75.116748 },
  facebookUrl: 'https://www.facebook.com/Lubertos413/',
  instagramUrl: 'https://www.instagram.com/lubertosbakerydeli/'
};

// Minutes from midnight. Index matches Date.getDay(): 0 = Sunday ... 6 = Saturday.
export const HOURS = {
  0: { open: 9 * 60, close: 20 * 60, label: '9:00 AM – 8:00 PM' },
  1: null,
  2: { open: 7 * 60, close: 20 * 60, label: '7:00 AM – 8:00 PM' },
  3: { open: 7 * 60, close: 20 * 60, label: '7:00 AM – 8:00 PM' },
  4: { open: 7 * 60, close: 20 * 60, label: '7:00 AM – 8:00 PM' },
  5: { open: 7 * 60, close: 21 * 60, label: '7:00 AM – 9:00 PM' },
  6: { open: 7 * 60, close: 21 * 60, label: '7:00 AM – 9:00 PM' }
};

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/*
 * Menu items and prices come from Luberto's takeout menu and printed bakery list.
 * Prices can change, so the counter price is final.
 */
export const MENU_GROUPS = [
  {
    id: 'popular',
    label: 'Popular',
    sections: [
      {
        title: null,
        items: [
          { name: 'Pizza – Large', desc: '', price: 15.25 },
          {
            name: 'Pink Vodka',
            desc: 'Tomato sauce, cream, vodka and black pepper.',
            price: 15.25
          },
          {
            name: 'Chicken Parmigiano',
            desc: 'With marinara sauce, melted cheese and a side of pasta.',
            price: 17.35
          },
          {
            name: 'Buffalo Wings (12)',
            desc: 'Served with bleu cheese and celery sticks.',
            price: 12.0
          },
          { name: 'Cheesesteak', desc: '', price: 9.4 },
          {
            name: 'Chicken Scarpariello',
            desc: 'Strips of chicken breast cooked in lemon, wine and garlic sauce.',
            price: 16.3
          }
        ]
      }
    ]
  },
  {
    id: 'pizza',
    label: 'Pizza',
    sections: [
      {
        title: 'New York Pizza',
        items: [
          { name: 'Pizza – Medium', desc: '', price: 13.65 },
          { name: 'Pizza – Large', desc: '', price: 15.25 },
          { name: 'Pizza – Brooklyn', desc: '', price: 16.75 },
          { name: 'Pizza – Sicilian', desc: '', price: 16.75 }
        ]
      },
      {
        title: 'Gourmet Pizza',
        note: 'Gourmet pies are made to order. Call for today’s pricing.',
        items: [
          {
            name: 'Margherita',
            desc: 'Fresh mozzarella, sauce, basil, olive oil and Romano cheese.',
            price: null
          },
          { name: 'White', desc: 'Mozzarella, olive oil and garlic.', price: null },
          {
            name: 'White Clam',
            desc: 'Fresh mozzarella, clams, hot peppers, garlic and olive oil.',
            price: null
          },
          {
            name: 'Vegetarian (White)',
            desc: 'Sliced tomatoes, garlic, broccoli florets, mozzarella and red onions.',
            price: null
          },
          {
            name: 'Barbecue',
            desc: 'Mozzarella cheese, barbecue sauce and grilled chicken breast.',
            price: null
          },
          {
            name: 'Basil Pesto (White)',
            desc: 'Basil pesto made with pine nuts, and mozzarella.',
            price: null
          },
          {
            name: 'Buffalo Chicken',
            desc: 'Mozzarella cheese, buffalo sauce and grilled chicken breast.',
            price: null
          },
          {
            name: 'Chicken Spinach',
            desc: 'Grilled chicken breast, spinach, mozzarella and red onions.',
            price: null
          },
          {
            name: 'Hot Pepper',
            desc: 'Red peppers, grilled chicken breast, hot peppers, sliced plum tomatoes and mozzarella.',
            price: null
          }
        ]
      },
      {
        title: 'Supreme Pizza',
        note: 'Choose your five favorite regular toppings.',
        items: [
          {
            name: 'Supreme – Medium',
            desc: 'Choose 5 of your favorite regular toppings.',
            price: 19.45
          },
          {
            name: 'Supreme – Large',
            desc: 'Choose 5 of your favorite regular toppings.',
            price: 21.8
          },
          {
            name: 'Supreme – Sicilian',
            desc: 'Choose 5 of your favorite regular toppings.',
            price: 23.66
          }
        ]
      }
    ]
  },
  {
    id: 'pasta',
    label: 'Pasta',
    sections: [
      {
        title: 'Pasta & Sauces',
        note: 'Homemade pasta dishes, served with our sauces and specialties.',
        items: [
          {
            name: 'Alfredo Sauce',
            desc: 'Made with cream sauce and imported Romano cheese.',
            price: 15.25
          },
          { name: 'Baked Manicotti', desc: '', price: 13.65 },
          { name: 'Baked Ziti', desc: '', price: 13.65 },
          {
            name: 'Baked Cheese Ravioli',
            desc: 'Topped with melted mozzarella cheese.',
            price: 13.65
          },
          { name: 'Baked Stuffed Shells', desc: '', price: 13.65 },
          {
            name: 'Boscaiola Sauce',
            desc: 'Mushrooms, ham, peas and marinara sauce.',
            price: 13.65
          },
          { name: 'Cheese Ravioli', desc: '', price: 12.85 },
          {
            name: 'Chicken and Mushroom',
            desc: 'Strips of chicken breast and mushrooms with marinara sauce.',
            price: 16.0
          },
          {
            name: 'Chicken Cacciatore',
            desc: 'Strips of chicken breast cooked with mushrooms, peppers, onions, marinara sauce and red pepper flakes.',
            price: 16.3
          },
          { name: 'Chicken Franchaise', desc: '', price: 17.8 },
          { name: 'Chicken Marsala', desc: '', price: 17.8 },
          {
            name: 'Chicken Parmigiano',
            desc: 'With marinara sauce, melted cheese and a side of pasta.',
            price: 17.35
          },
          {
            name: 'Chicken Piccata',
            desc: 'Lemon, wine and butter sauce with capers and roasted peppers over pasta.',
            price: 17.8
          },
          {
            name: 'Chicken Scarpariello',
            desc: 'Strips of chicken breast cooked in lemon, wine and garlic sauce.',
            price: 16.3
          },
          { name: 'Clam Sauce – White', desc: '', price: 16.8 },
          { name: 'Clam Sauce – Red', desc: '', price: 16.8 },
          {
            name: 'Cubana Sauce',
            desc: 'Prosciutto, hot peppers with pink sauce.',
            price: 16.0
          },
          {
            name: 'Eggplant Parmigiano',
            desc: 'With a side of pasta.',
            price: 17.85
          },
          {
            name: 'Fresh Vegetables – Red',
            desc: 'Zucchini, mushrooms, broccoli and plum tomatoes with tomato sauce.',
            price: 14.8
          },
          {
            name: 'Fresh Vegetables – White',
            desc: 'Zucchini, mushrooms, broccoli and plum tomatoes with white wine sauce.',
            price: 14.8
          },
          { name: 'Marinara Sauce', desc: '', price: 12.6 },
          { name: 'Meat Lasagna', desc: '', price: 14.2 },
          { name: 'Meat Sauce', desc: '', price: 14.7 },
          {
            name: 'Mussels Sauce',
            desc: 'With red sauce, garlic, hot peppers and Italian seasoning.',
            price: 16.3
          },
          {
            name: 'Oil, Garlic, Anchovy and Hot Peppers',
            desc: '',
            price: 13.95
          },
          {
            name: 'Parmigiana',
            desc: 'Pink sauce topped with fresh mozzarella cheese.',
            price: 14.2
          },
          {
            name: 'Pescatore – Red',
            desc: 'Clams, mussels, shrimp and calamari in red sauce.',
            price: 19.2
          },
          {
            name: 'Pescatore – White',
            desc: 'Clams, mussels, shrimp and calamari in white sauce.',
            price: 19.2
          },
          {
            name: 'Pesto Sauce',
            desc: 'Pasta with a blend of basil pesto, olive oil, garlic and pine nuts.',
            price: 15.25
          },
          {
            name: 'Pink Vodka',
            desc: 'Tomato sauce, cream, vodka and black pepper.',
            price: 15.25
          },
          {
            name: 'Puttanesca',
            desc: 'Marinara sauce, black olives, capers, hot peppers and Italian seasonings.',
            price: 14.95
          },
          { name: 'Sauce with Meatballs', desc: '', price: 13.75 },
          { name: 'Sauce with Sausage', desc: '', price: 14.45 },
          {
            name: 'Sausage and Hot Peppers',
            desc: 'With marinara sauce.',
            price: 14.95
          },
          {
            name: 'Shrimp Fra Diavolo',
            desc: 'In a spicy marinara sauce.',
            price: 19.2
          },
          {
            name: 'Shrimp Scampi',
            desc: 'Made with wine, lemon and garlic sauce.',
            price: 19.2
          },
          { name: 'Veal Franchaise', desc: '', price: 19.95 },
          { name: 'Veal Marsala', desc: '', price: 19.95 },
          {
            name: 'Veal Parm',
            desc: 'With marinara sauce, melted cheese and a side of pasta.',
            price: 19.45
          },
          {
            name: 'Veal Piccata',
            desc: 'Lemon, wine and butter sauce with capers and roasted peppers over pasta.',
            price: 19.95
          }
        ]
      }
    ]
  },
  {
    id: 'sandwiches',
    label: 'Sandwiches',
    sections: [
      {
        title: 'Hoagies',
        note: 'Served with lettuce, tomatoes, onions, hot peppers, oil and vinegar. Choice of American or provolone cheese.',
        items: [
          { name: 'Cheese Hoagie', desc: '', price: 8.3 },
          { name: 'Salami Hoagie', desc: '', price: 8.4 },
          { name: 'Ham & Cheese Hoagie', desc: '', price: 8.4 },
          { name: 'Italian Hoagie', desc: '', price: 8.4 },
          { name: 'Prosciutto Hoagie', desc: '', price: 10.5 },
          { name: 'Roast Beef Hoagie', desc: '', price: 9.35 },
          { name: 'Turkey Hoagie', desc: '', price: 8.8 },
          { name: 'Tuna Hoagie', desc: '', price: 8.7 },
          { name: 'Chicken Salad Hoagie', desc: '', price: 9.75 },
          { name: 'Tuna and Cheese Hoagie', desc: '', price: 9.25 }
        ]
      },
      {
        title: 'Cold Sandwiches',
        note: 'Fresh-made sandwiches with your favorite options.',
        items: [
          { name: 'Chicken Salad Sandwich', desc: '', price: 7.5 },
          { name: 'Ham and Cheese Sandwich', desc: '', price: 6.75 },
          { name: 'Salami and Cheese Sandwich', desc: '', price: 6.75 },
          { name: 'Ham Sandwich', desc: '', price: 6.0 },
          { name: 'Prosciutto Sandwich', desc: '', price: 7.4 },
          { name: 'Roast Beef Sandwich', desc: '', price: 6.85 },
          { name: 'Sliced Turkey Breast Sandwich', desc: '', price: 6.25 },
          { name: 'Tuna Salad Sandwich', desc: '', price: 7.35 }
        ]
      },
      {
        title: 'Hot Sandwiches',
        items: [
          { name: 'Burger and Fries', desc: '', price: 10.25 },
          { name: 'Chicken Parmigiano Sandwich', desc: '', price: 9.75 },
          { name: 'Eggplant Parmigiano Sandwich', desc: '', price: 9.6 },
          { name: 'Grilled Sausage', desc: '', price: 8.7 },
          { name: 'Grilled Chicken Sandwich', desc: '', price: 9.4 },
          { name: 'Italian Omelet', desc: '', price: 8.7 },
          { name: 'Italian Sausage', desc: '', price: 8.4 },
          { name: 'Italian Sausage with Cheese', desc: '', price: 8.95 },
          { name: 'Meatball Parmigiano Sandwich', desc: '', price: 8.95 },
          { name: 'Meatball Sandwich', desc: '', price: 8.4 },
          { name: 'Veal Parmigiano Sandwich', desc: '', price: 10.5 },
          { name: 'Vegetable Hoagie', desc: '', price: 9.4 }
        ]
      },
      {
        title: 'Panini',
        note: 'Served on grilled Italian bread.',
        items: [
          {
            name: 'Pan Melanzano',
            desc: 'Grilled Italian bread with tomatoes, fresh mozzarella, sliced basil, extra virgin olive oil and sliced eggplant.',
            price: 10.25
          },
          {
            name: 'Pan Di Portobello',
            desc: 'Grilled Italian bread with Portobello mushrooms, roasted peppers, fresh mozzarella, extra virgin olive oil and sun-dried tomatoes.',
            price: 10.25
          },
          {
            name: 'Pan Di Polo Parmigiano',
            desc: 'Grilled Italian bread with lightly breaded chicken tenders, topped with tomato sauce, mozzarella and basil.',
            price: 10.25
          },
          {
            name: 'Pan Melanzano Parmigiano',
            desc: 'Grilled Italian bread with sliced eggplant, tomato sauce, mozzarella and basil.',
            price: 10.25
          },
          {
            name: 'Pan Prosciutto',
            desc: 'Grilled Italian bread with tomatoes, mozzarella, sliced basil, extra virgin olive oil and prosciutto.',
            price: 10.25
          },
          {
            name: 'Pan Con Polo',
            desc: 'Grilled Italian bread with grilled chicken, fresh spinach, roasted peppers and mozzarella.',
            price: 10.25
          }
        ]
      },
      {
        title: 'Steaks',
        items: [
          {
            name: 'Buffalo Chicken Cheesesteak',
            desc: 'With fried onions and cheese.',
            price: 9.85
          },
          { name: 'Cheesesteak Hoagie', desc: '', price: 9.9 },
          { name: 'Cheesesteak', desc: '', price: 9.4 },
          { name: 'Chicken Cheesesteak Hoagie', desc: '', price: 9.5 },
          { name: 'Chicken Cheesesteak', desc: '', price: 9.4 },
          { name: 'Chicken Steak', desc: '', price: 8.95 },
          { name: 'Pizza Steak', desc: '', price: 9.4 },
          {
            name: 'Special Chicken Steak',
            desc: 'Mushrooms, green peppers, pepperoni, onions, extra cheese and tomato sauce.',
            price: 9.9
          },
          {
            name: 'Special Steak Sandwich',
            desc: 'Mushrooms, green peppers, pepperoni, onions, extra cheese and tomato sauce.',
            price: 9.95
          },
          { name: 'Steak Sandwich', desc: '', price: 8.95 }
        ]
      },
      {
        title: 'Wraps',
        items: [
          { name: 'Buffalo Chicken Wrap', desc: '', price: 8.99 },
          { name: 'Chicken Spinach Wrap', desc: '', price: 8.99 },
          { name: 'Italian Wrap', desc: '', price: 7.99 },
          { name: 'Turkey Club Wrap', desc: '', price: 8.5 },
          { name: 'Chicken Caesar Wrap', desc: '', price: 7.99 },
          { name: 'Steak Wrap', desc: '', price: 8.95 }
        ]
      },
      {
        title: 'Stromboli',
        note: 'Ask for today’s pricing.',
        items: [
          {
            name: 'Stromboli Cacciatore',
            desc: 'Chicken, sauce, mushrooms, onions and green peppers.',
            price: null
          },
          { name: 'Stromboli Cheese', desc: 'Mozzarella and sauce.', price: null },
          { name: 'Stromboli Chicken', desc: 'Chicken, sauce and mozzarella.', price: null },
          {
            name: 'Stromboli Italian',
            desc: 'Ham, pepperoni, mushrooms, sausage, mozzarella and sauce.',
            price: null
          },
          { name: 'Stromboli Pepperoni', desc: 'Mozzarella, pepperoni and sauce.', price: null },
          { name: 'Stromboli Steak', desc: '', price: null },
          {
            name: 'Stromboli Supreme',
            desc: 'Chicken, broccoli, mushrooms and garlic.',
            price: null
          },
          {
            name: 'Stromboli Veggie',
            desc: 'Broccoli, mushrooms, green peppers, onions, spinach, mozzarella, garlic and sauce.',
            price: null
          }
        ]
      }
    ]
  },
  {
    id: 'appetizers',
    label: 'Appetizers',
    sections: [
      {
        title: 'Starters & Soups',
        items: [
          {
            name: 'Buffalo Wings (12)',
            desc: 'Served with bleu cheese and celery sticks.',
            price: 12.0
          },
          {
            name: 'Buffalo Wings Bucket',
            desc: 'Served with bleu cheese and celery sticks.',
            price: 48.99
          },
          { name: 'Chicken Fingers', desc: '', price: 8.65 },
          {
            name: 'Chicken Parmigiano Strips',
            desc: 'Fried chicken breast strips with sauce, Romano cheese and mozzarella.',
            price: 9.45
          },
          {
            name: 'Eggplant Parmigiano App',
            desc: 'Sauce, eggplant, mozzarella and Romano cheese.',
            price: 10.25
          },
          { name: 'French Fries', desc: '', price: 4.5 },
          { name: 'French Fries with Cheese', desc: '', price: 5.25 },
          {
            name: 'Fried Calamari',
            desc: 'Served with a side of sauce and a lemon wedge.',
            price: 11.85
          },
          { name: 'Fried Shrimp', desc: '', price: 11.25 },
          {
            name: 'Fried Combo',
            desc: 'Fried zucchini, mozzarella sticks and chicken breast strips with marinara sauce on the side.',
            price: 8.95
          },
          { name: 'Mozzarella Sticks', desc: 'Served with marinara sauce.', price: 6.85 },
          { name: 'Fried Zucchini', desc: 'Fresh zucchini battered and lightly fried.', price: 6.7 },
          { name: 'Italian Eggplant', desc: 'Fresh eggplant battered and lightly fried.', price: 6.55 },
          {
            name: 'Italian Vegetable Soup',
            desc: 'Seasoned broth filled with vegetables, pastina and Romano cheese.',
            price: 5.15
          },
          {
            name: 'Italian Wedding Soup',
            desc: 'Seasoned broth, pastina, meatballs, spinach and Romano cheese.',
            price: 5.15
          },
          {
            name: 'Mussels',
            desc: 'With red tomato sauce, hot peppers and Italian spices.',
            price: 11.05
          },
          { name: 'Onion Rings', desc: '', price: 5.25 }
        ]
      },
      {
        title: 'Panzerotti',
        note: 'Otherwise known as fried calzone.',
        items: [
          {
            name: 'Panzerotti with Olives',
            desc: 'Scallions, black olives, Italian plum tomatoes and mozzarella.',
            price: 8.7
          },
          { name: 'Panzerotti Ham', desc: 'Mozzarella, sauce, ham and capers.', price: 7.35 },
          { name: 'Panzerotti Cheeses', desc: 'Ricotta, mozzarella and sauce.', price: 7.35 },
          {
            name: 'Panzerotti Pepperoni and Cheeses',
            desc: 'Pepperoni and assorted cheeses.',
            price: 7.35
          }
        ]
      }
    ]
  },
  {
    id: 'salads',
    label: 'Salads & Sides',
    sections: [
      {
        title: 'Salads',
        items: [
          {
            name: 'Antipasto',
            desc: 'Ham, salami, provolone, fresh sliced meats and cheeses, roasted peppers, artichoke hearts and eggplant, olives on a bed of lettuce. Served with bread.',
            price: 9.25
          },
          { name: 'Caesar Salad', desc: '', price: 7.05 },
          { name: 'Chicken Caesar Salad', desc: '', price: 9.2 },
          {
            name: 'Cooked Broccoli and Cauliflower Salad',
            desc: 'Broccoli and cauliflower sautéed with garlic and olive oil.',
            price: 8.95
          },
          {
            name: 'Cooked Zucchini and Eggplant Salad',
            desc: 'Zucchini, eggplant, olives and fresh tomatoes sautéed with garlic and olive oil.',
            price: 8.95
          },
          { name: 'Dinner Salad', desc: 'Lettuce, red cabbage and croutons.', price: 3.0 },
          { name: 'House Antipasto', desc: '', price: 11.3 },
          {
            name: 'Italian Salad',
            desc: 'Fresh salad greens, Italian plum tomatoes, green peppers, cucumbers, green olives and a few red onions.',
            price: 5.75
          },
          {
            name: 'Tossed Salad',
            desc: 'Lettuce and garden vegetables, tomatoes, cucumbers and red onions.',
            price: 5.2
          }
        ]
      },
      {
        title: 'Sides',
        items: [
          { name: 'Side Chicken', desc: '3 grilled chicken tenders.', price: 3.95 },
          { name: 'Side Meatball', desc: '', price: 1.32 },
          { name: 'Side Meatballs', desc: '3 meatballs in marinara.', price: 3.95 },
          { name: 'Side Sausages', desc: '3 sausage links in marinara.', price: 3.95 },
          { name: 'Bread Roll', desc: '', price: 0.4 },
          { name: 'Side Broccoli', desc: 'Sautéed in garlic and oil.', price: 5.5 },
          { name: 'Side of Pasta', desc: 'Side of pasta in marinara sauce.', price: 6.9 },
          { name: 'Side Spinach', desc: 'Sautéed in garlic and oil.', price: 5.5 }
        ]
      }
    ]
  },
  {
    id: 'breakfast',
    label: 'Breakfast & Kids',
    sections: [
      {
        title: 'Breakfast',
        items: [
          { name: 'Bagel', desc: '', price: 1.0 },
          {
            name: 'Bacon, Egg and American Cheese on a Fresh Roll',
            desc: '',
            price: 5.0
          }
        ]
      },
      {
        title: 'Kids Menu',
        items: [
          { name: 'Kids Chicken Fingers', desc: '', price: 5.8 },
          { name: 'Kids Gnocchi', desc: 'Gnocchi in marinara sauce.', price: 6.45 },
          { name: 'Kids Grilled Cheese', desc: '', price: 6.1 },
          { name: 'Kids Macaroni and Cheese', desc: '', price: 6.1 },
          { name: 'Kids Meatball Sandwich', desc: '', price: 6.1 },
          { name: 'Kids Pasta and Meatballs', desc: '', price: 6.1 },
          { name: 'Kids Ravioli', desc: '', price: 6.1 }
        ]
      }
    ]
  }
];

export const GALLERY = [
  {
    src: '/images/gallery-01.webp',
    caption: 'Fresh-baked loaves',
    category: 'Bakery',
    alt: 'Fresh oval loaves of bread with scored tops on a cooling rack.'
  },
  {
    src: '/images/gallery-06.webp',
    caption: 'The pastry case',
    category: 'Bakery',
    alt: 'A glass bakery case filled with cakes, cookies and dessert bars.'
  },
  {
    src: '/images/gallery-10.webp',
    caption: 'Arancini, golden and crisp',
    category: 'From the kitchen',
    alt: 'Golden fried arancini on a white plate, one cut open to show the rice filling.'
  },
  {
    src: '/images/gallery-02.webp',
    caption: 'Cream puffs',
    category: 'Bakery',
    alt: 'Cream puffs dusted with powdered sugar and topped with cherries.'
  },
  {
    src: '/images/gallery-11.webp',
    caption: 'Penne with chicken & spinach',
    category: 'From the kitchen',
    alt: 'Penne pasta with chicken, spinach, bacon and sun-dried tomatoes in a creamy sauce.'
  },
  {
    src: '/images/gallery-07.webp',
    caption: 'Tortellini salad',
    category: 'Deli case',
    alt: 'Tortellini salad with broccoli, tomatoes, red onion and capers.'
  },
  {
    src: '/images/gallery-16.webp',
    caption: 'Stuffed peppers & sausage',
    category: 'From the kitchen',
    alt: 'Stuffed bell peppers topped with melted cheese beside sausage and broccoli rabe.'
  },
  {
    src: '/images/gallery-03.webp',
    caption: 'Tomato, basil & mozzarella',
    category: 'From the kitchen',
    alt: 'Cherry tomatoes, fresh mozzarella and basil with olive oil.'
  },
  {
    src: '/images/gallery-04.webp',
    caption: 'Seafood, greens & pasta',
    category: 'From the kitchen',
    alt: 'A spread of sautéed spinach, breaded seafood with lemon, and pasta with a creamy sauce.'
  },
  {
    src: '/images/gallery-05.webp',
    caption: 'Pasta with broccoli & cream sauce',
    category: 'From the kitchen',
    alt: 'Pasta topped with chicken and broccoli in a creamy sauce.'
  },
  {
    src: '/images/gallery-08.webp',
    caption: 'Shrimp & tortellini',
    category: 'From the kitchen',
    alt: 'Shrimp and tortellini tossed with spinach in a light sauce.'
  },
  {
    src: '/images/gallery-09.webp',
    caption: 'Zeppole & bruschetta',
    category: 'From the kitchen',
    alt: 'Powdered zeppole with cream beside toasted bruschetta and fresh tomato topping.'
  },
  {
    src: '/images/gallery-12.webp',
    caption: 'Fresh bread shelf',
    category: 'Bakery',
    alt: 'Loaves of bread lined up on wooden shelves behind the bakery counter.'
  },
  {
    src: '/images/gallery-13.webp',
    caption: 'Rotini pasta salad',
    category: 'Deli case',
    alt: 'Colorful rotini pasta salad with chicken, vegetables and fresh herbs.'
  },
  {
    src: '/images/gallery-14.webp',
    caption: 'Our daily bread selection',
    category: 'Bakery',
    alt: 'Wooden racks of fresh bread with flavor labels in the bakery.'
  },
  {
    src: '/images/gallery-15.webp',
    caption: 'Chicken with creamy pasta',
    category: 'From the kitchen',
    alt: 'A chicken cutlet over creamy pasta with bacon and peas.'
  }
];

export const BAKERY_TABS = [
  {
    id: 'breads',
    label: 'Breads & rolls',
    intro: 'Baked fresh every day. Ask at the counter what is still warm.',
    lists: [
      {
        title: 'Loaves',
        items: [
          { name: 'White', price: '$3.99' },
          { name: 'Wheat', price: '$3.99' },
          { name: 'Italian Loaf', price: '$3.99' },
          { name: 'Seeded Italian Loaf', price: '$3.99' },
          { name: 'Italian Round', price: '$4.25' },
          { name: 'Seeded Italian Round', price: '$4.25' },
          { name: 'Sourdough', price: '$4.25' },
          { name: 'Jewish Rye', price: '$4.25' },
          { name: 'Rye with Seeds', price: '$4.25' },
          { name: '7 Grain', price: '$4.50' },
          { name: 'Semolina Loaf', price: '$4.25' },
          { name: 'Semolina Round', price: '$4.25' },
          { name: 'Semolina Braided', price: '$4.25' },
          { name: 'Seeded Semolina Loaf, Round or Braided', price: '$4.25' },
          { name: 'Baguette', price: '$3.50' },
          { name: 'Seeded Baguette', price: '$4.50' },
          { name: 'Dill & Onion Loaf', price: '$4.50' },
          { name: 'Kalamata Olive', price: '$4.50' },
          { name: 'Rosemary & Olive Oil', price: '$4.50' },
          { name: 'Pumpernickel Loaf', price: '$4.50' },
          { name: 'Pumpernickel Rye Loaf', price: '$4.50' },
          { name: 'Pumpernickel Rye Round', price: '$4.50' }
        ]
      },
      {
        title: 'Rolls & bagels',
        items: [
          {
            name: 'Club, Football, Kaiser, Onion, Semolina or Torpedo Roll',
            price: '$6.99 per dozen, $3.99 for 6, $0.70 each'
          },
          { name: 'Soft Dinner Roll', price: '$6.99 / dozen' },
          { name: 'Hoagie Roll', price: '$1.00 each' },
          { name: 'Kitchen Roll', price: '$0.40 each' },
          {
            name: 'Bagels: plain, sesame, wheat, cinnamon raisin, onion or everything',
            price: 'Ask for price'
          }
        ]
      }
    ]
  },
  {
    id: 'pastries',
    label: 'Pastries & pies',
    intro: 'From the pastry case: flaky, creamy and baked in small batches.',
    lists: [
      {
        title: 'Pastries',
        items: [
          { name: 'Mini Cream Puff', price: '$1.25' },
          { name: 'Large Cream Puff', price: '$3.00' },
          { name: 'Mini Eclair', price: '$1.25' },
          { name: 'Large Eclair', price: '$3.00' },
          { name: 'Mini Cannoli', price: '$2.00' },
          { name: 'Large Cannoli', price: '$3.00' },
          { name: 'Small Sfogliatelle', price: '$1.75' },
          { name: 'Large Sfogliatelle', price: '$2.99' },
          { name: 'Pasticciotti: vanilla or chocolate', price: '$2.99' },
          { name: 'Pasticciotti: ricotta/lemon or custard/lemon', price: '$4.99, special order' },
          { name: 'Lobster Tail', price: '$3.25' },
          { name: 'St. Joseph’s Pastry', price: '$5.50' },
          { name: 'Cannoli Cream Puff', price: '$5.50' },
          { name: 'Casatelle', price: '$2.25' },
          { name: 'Pasta Croce', price: '$1.99' },
          { name: 'Large Baba', price: '$4.99' },
          { name: 'Mini Cheesecake', price: '$5.25' },
          { name: 'Mini Chocolate Mousse', price: '$5.25' },
          { name: 'Mini Cake', price: '$5.25' },
          { name: 'Tiramisu Slice', price: '$3.25' }
        ]
      },
      {
        title: 'Pies',
        items: [
          { name: 'Apple', price: '$14.99' },
          { name: 'Caramel Apple Walnut', price: '$15.99' },
          { name: 'Peach', price: '$17.99' },
          { name: '5 Fruit', price: '$15.99' },
          { name: 'Pecan', price: '$17.99' },
          { name: 'Blueberry', price: '$19.99' },
          { name: 'Cherry', price: '$18.99' },
          { name: 'Strawberry Rhubarb', price: '$14.99' },
          { name: 'Very Berry', price: '$16.99' },
          { name: 'Cookies and Cream', price: '$14.99' },
          { name: 'Lemon Meringue', price: '$14.99' },
          { name: 'Chocolate Cream', price: '$14.99' },
          { name: 'Key Lime', price: '$14.99' },
          { name: 'Coconut Custard', price: '$14.99' },
          { name: 'Coconut Cream', price: '$14.99' },
          { name: 'Banana Cream', price: '$14.99' },
          { name: 'Pumpkin', price: '$15.99' },
          { name: 'Pumpkin Cheese Swirl', price: '$15.99' }
        ]
      }
    ]
  },
  {
    id: 'cookies',
    label: 'Cookies',
    intro: 'Sold by the pound from the bakery counter, plus a few case favorites.',
    lists: [
      {
        title: 'Butter cookies',
        price: '$13.99 / lb',
        items: [
          'Chocolate Chip, small and large',
          'Cut-Outs (shapes may differ)',
          'Chocolate-Dipped Shells with nonpareils',
          'Chocolate-Dipped with White Chocolate Drizzle',
          'Spritz',
          'Jam Drops: raspberry, lemon or apricot',
          'Chocolate Drops',
          'Pockets: raspberry, lemon or apricot',
          'Raspberry-Filled Sandwiches',
          'Linzer Tart with raspberry filling',
          'Russian Tea (contains walnuts)'
        ]
      },
      {
        title: 'Italian cookies',
        price: '$24.99 / lb',
        items: [
          '7-Layer Rainbow',
          'Italian Horn',
          'Almond (flourless)',
          'Bocche di Dama (almond cookie with a cherry center, flourless)',
          'Italian Pockets (almond filling)',
          'Almond and Coffee (flourless)',
          'Lemondrop',
          'Pink Almond (flourless)',
          'Almond Cookie, topped with sliced almonds',
          'Piped Almond Cookie, topped with a cherry'
        ]
      },
      {
        title: 'Pignoli',
        price: '$29.99 / lb',
        items: ['Almond cookie with pine nuts (flourless)']
      },
      {
        title: 'From the case',
        items: [
          { name: 'Black and White Cookie', price: '$2.75 each' },
          { name: 'Tea Biscuits', price: '2 for $3.00, 6 for $7.50' },
          { name: 'Nutella Tart', price: '$2.75' },
          { name: 'Apricot, Raspberry or Pignoli Tart', price: '$2.75–$3.50' },
          { name: 'Pistachio Tart', price: '$3.50' },
          { name: 'Cupcakes', price: '$2.00 each, $11 for 6, $22 for 12' },
          { name: 'Specialty Cupcakes', price: '$3.00 each, $17 for 6, $35 for 12' }
        ]
      }
    ]
  },
  {
    id: 'cakes',
    label: 'Cakes & special orders',
    intro: 'Cakes are available in all sizes. Call us for custom cakes and special orders.',
    lists: [
      {
        title: 'Special cakes',
        note: 'Made to order. Call for sizes and pricing.',
        items: [
          'Cannoli: yellow cake with cannoli cream and mini cannoli',
          'Death by Chocolate: chocolate cake, chocolate filling and ganache',
          'Red Velvet: with cream cheese frosting',
          'Strawberry Shortcake: yellow cake, strawberry filling and whipped cream',
          'Italian Rum: rum-soaked yellow cake with chocolate mousse, custard and whipped cream',
          'Carrot: contains walnuts, raisins and coconut, with cream cheese frosting',
          'Tres Leches: yellow cake soaked in three milks',
          'Tiramisu: yellow cake soaked in espresso and rum with mascarpone icing',
          'German Chocolate: chocolate cake with coconut-pecan icing',
          'Black Forest: chocolate cake with cherries and whipped cream'
        ]
      },
      {
        title: 'From the case',
        items: [
          { name: 'Shadow Cake, 7"', price: '$18.99' },
          { name: 'Yellow Cake, 7"', price: '$18.99' },
          { name: 'Chocolate Truffle Cake', price: '$14.99' },
          { name: 'Chocolate Raspberry Torte, 8"', price: '$21.99' },
          { name: 'Chocolate Mousse Torte, 8"', price: '$21.99' },
          { name: 'Boston Cream', price: '$21.99' },
          { name: 'Eclair Cake, 8"', price: '$21.99' },
          { name: 'Tiramisu, 5" × 5"', price: '$9.99' },
          { name: 'Fruit Tart (small)', price: '$8.99' },
          { name: 'Fruit Tart (large)', price: '$25.99' }
        ]
      }
    ]
  }
];

export const BAKERY_SPECIALS = [
  {
    title: 'Paint your own cookies',
    detail: 'A fun bakery favorite for little hands. $3 each with 48 hours notice.'
  },
  {
    title: 'Packaged sweets',
    detail: 'Cookies, pastries and treats packed to share or bring to a gathering.'
  },
  {
    title: 'Custom cakes',
    detail: 'Available in all sizes. Ask at the bakery counter.'
  }
];

export const BAKERY_PAGES = [
  { src: '/images/bakery-list/bakery-01.webp', caption: 'Pies', category: 'Printed bakery list' },
  { src: '/images/bakery-list/bakery-02.webp', caption: 'Cakes in our case', category: 'Printed bakery list' },
  { src: '/images/bakery-list/bakery-03.webp', caption: 'Pastries & cannoli', category: 'Printed bakery list' },
  { src: '/images/bakery-list/bakery-04.webp', caption: 'Sfogliatelle & pasticciotti', category: 'Printed bakery list' },
  { src: '/images/bakery-list/bakery-05.webp', caption: 'Italian pastries & tarts', category: 'Printed bakery list' },
  { src: '/images/bakery-list/bakery-06.webp', caption: 'Tarts, biscotti & more', category: 'Printed bakery list' },
  { src: '/images/bakery-list/bakery-07.webp', caption: 'Mini desserts & cupcakes', category: 'Printed bakery list' },
  { src: '/images/bakery-list/bakery-08.webp', caption: 'Special cakes', category: 'Printed bakery list' },
  { src: '/images/bakery-list/bakery-09.webp', caption: 'Cakes', category: 'Printed bakery list' },
  { src: '/images/bakery-list/bakery-10.webp', caption: 'Classic cakes & fruit tart', category: 'Printed bakery list' },
  { src: '/images/bakery-list/bakery-11.webp', caption: 'Breads & rolls', category: 'Printed bakery list' }
];

// Shared by the browser menu and the generated Worker catalog so item IDs always match.
// IDs use the dish name and price, so a popular favorite and its category entry are the same item.
const menuSlug = (value) =>
  String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const menuItemId = (name, price) =>
  `${menuSlug(name)}-${price == null ? 'ask' : Math.round(price * 100)}`;
