# Veto — Pet Shop, Adoption & Vet Clinic (Full-Stack Phase 2)

**Course:** Web Programming — Fall 2026  
**Institution:** Faculty of Computers and Data Science, Alexandria University

## Overview

Veto is a full-stack web application for a pet shop and veterinary clinic in Alexandria. Visitors can browse animals for sale and adoption, shop for pet food and supplies, inspect individual pet or product details, place cart orders, submit adoption requests, book vet appointments, and manage store inventory (add, edit, and delete pets and supplies) with all data persisted in MongoDB.

## Team Members

| # | Full Name | Student ID | Phase 1 Contribution | Phase 2 Contribution |
|---|---|---|---|---|
| 1 | Negad Ahmed Abdelsalam (نجاد أحمد عبدالسلام) | `2401245791` | Navbar & Hero section (`index.html`, `navbar.css`) | Express server setup, MongoDB connection, static hosting, `data.js` and `seed.js` |
| 2 | Moataz Hany Sobhy Mahmoud (معتز هانئ صبحي محمود) | `2401249546` | About Us & 4 Category photo cards (`index.html`, `about.css`) | `Pet` Mongoose model and `/api/pets` CRUD & filter routes |
| 3 | Peter Hany Fawzy (بيتر هاني فوزي) | `2401247383` | Services section — 11 services (`index.html`, `services-home.css`) | `Vet` Mongoose model (`models/Vet.js`), `GET /api/vets` and dynamic `vets.html` / `js/vets.js` |
| 4 | Shady Hossam Eid (شادي حسام عيد) | `23011295` | Why Choose Us FAQ & Light/Dark toggle (`why-us.css`, `faq.js`, `theme.js`) | `Product` Mongoose model and `/api/products` CRUD & filter routes |
| 5 | Youssef Abdelkarim Mohamed (يوسف عبدالكريم محمد) | `2401245859` | Testimonials & Branches slider (`testimonials.css`, `testimonials.js`) | `Review` model, `/api/reviews`, Landing Testimonials API loading (`js/testimonials.js`) & theme persistence |
| 6 | Youssef Mohamed Ali Elsayed (يوسف محمد علي السيد) | `2401244803` | Vet booking form & live summary (`booking.html`, `booking.css`, `booking.js`) | `Appointment` & `AdoptionRequest` models and booking form `POST /api/appointments` integration |
| 7 | Youssef Gad Elkarim Mohamed (يوسف جاد الكريم محمد) | `23011631` | Animals page (`animals.html`, `shop.css`, `shop.js`) | Dynamic Animals & Supplies listing with API filters (`animals.html`, `products.html`, `js/shop.js`, `js/api.js`) |
| 8 | Yassin Haitham Ahmed (ياسين هيثم أحمد) | `2401246804` | Login/Register page & Footer (`login.html`, `login.css`, `login.js`, `footer.css`) | Manage Dashboard (`manage.html`, `css/manage.css`, `js/manage.js`) for Add, Edit, and Delete |
| 9 | Moataz Ahmed Farghal (معتز أحمد فرغل) | `23011554` | Shopping Cart drawer & checkout UI (`cart.css`, `cart.js`) | `Order` model, Cart checkout `POST /api/orders`, Visitor Submissions tab, and `README.md` |
| 10 | Ali Ahmed Hagras (علي أحمد هجرس) | `2401245054` | Supplies page (`products.html`, `shop.css`) | Dedicated Item Details page (`details.html`, `css/details.css`, `js/details.js`) connected to `/api/pets/:id` and `/api/products/:id` |

## Tech Stack

- **Front-End:** HTML5, CSS3 (Light & Dark mode matching the 1280px Figma design), Vanilla JavaScript (`fetch()` API)
- **Back-End:** Node.js, Express.js, CORS, dotenv, nodemon
- **Database:** MongoDB with Mongoose ODM (7 collections: `pets`, `products`, `appointments`, `adoptionrequests`, `orders`, `reviews`, `vets`)

## Project Structure

```text
Veto_Phase2/
├── backend/
│   ├── models/
│   │   ├── Pet.js
│   │   ├── Product.js
│   │   ├── Appointment.js
│   │   ├── AdoptionRequest.js
│   │   ├── Order.js
│   │   ├── Review.js
│   │   └── Vet.js
│   ├── data.js
│   ├── seed.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── index.html
│   ├── animals.html
│   ├── products.html
│   ├── details.html
│   ├── manage.html
│   ├── booking.html
│   ├── vets.html
│   ├── login.html
│   ├── css/
│   ├── js/
│   └── images/
├── screenshots/
├── .gitignore
└── README.md
```

## How to Run

### 1. Prerequisites
Install:
- [Node.js](https://nodejs.org/) (v18 or later)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally (or a MongoDB Atlas URI)

### 2. Environment Variables
Inside `backend/`, create a `.env` file (you can copy `backend/.env.example`):

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/veto
```

*(If `.env` is omitted, the server defaults to `PORT=3000` and `MONGO_URI=mongodb://127.0.0.1:27017/veto`.)*

### 3. Install, Seed, and Start
Open a terminal inside the `backend/` folder and run:

```bash
cd backend
npm install
npm run seed
npm run dev
```

Then open your browser at:
- **Landing Page:** `http://localhost:3000`
- **Animals Listing:** `http://localhost:3000/animals.html`
- **Supplies Listing:** `http://localhost:3000/products.html`
- **Manage Dashboard:** `http://localhost:3000/manage.html`
- **Book a Vet:** `http://localhost:3000/booking.html`

## API Routes

### Pets (Main Collection)
| Method | Route | Description |
|---|---|---|
| `GET` | `/api/pets` | Get all pets; supports `?category=dogs\|cats\|birds`, `?listingType=sale\|adopt`, `?search=` |
| `GET` | `/api/pets/:id` | Get a single pet by ID (`400` invalid ID, `404` not found) |
| `POST` | `/api/pets` | Add a new pet (`201` created, `400` missing/invalid fields) |
| `PUT` | `/api/pets/:id` | Update an existing pet (`200` updated, `400`/`404` on errors) |
| `DELETE` | `/api/pets/:id` | Delete a pet by ID (`200` deleted, `400`/`404` on errors) |

### Supplies / Products
| Method | Route | Description |
|---|---|---|
| `GET` | `/api/products` | Get all supplies; supports `?category=food\|litter\|toys\|accessories`, `?pet=dogs\|cats\|birds`, `?search=` |
| `GET` | `/api/products/:id` | Get a single product by ID (`400`/`404` on errors) |
| `POST` | `/api/products` | Add a new product (`201` created, `400` on invalid input) |
| `PUT` | `/api/products/:id` | Update a product (`200` updated, `400`/`404` on errors) |
| `DELETE` | `/api/products/:id` | Delete a product (`200` deleted, `400`/`404` on errors) |

### Visitor-Created Collections & Supporting Routes
| Method | Route | Description |
|---|---|---|
| `GET` | `/api/appointments` | List all submitted vet appointments (newest first) |
| `POST` | `/api/appointments` | Save a new vet appointment from `booking.html` (`201` created, `400` invalid) |
| `GET` | `/api/adoptions` | List all submitted adoption requests |
| `POST` | `/api/adoptions` | Save a new adoption request from the adoption modal (`201` created, `400` invalid) |
| `GET` | `/api/orders` | List all submitted cart orders |
| `POST` | `/api/orders` | Save a new checkout order from the shopping cart (`201` created, `400` invalid) |
| `GET` | `/api/reviews` | Load customer testimonials for the landing page |
| `POST` | `/api/reviews` | Create a customer review |
| `GET` | `/api/vets` | Load the 6 clinic vets for `vets.html` and the booking dropdown |

## Screenshots

### Landing Page (Light Mode)
![Landing Page Light](screenshots/landing-light.png)

### Landing Page (Dark Mode)
![Landing Page Dark](screenshots/landing-dark.png)

### Animals Listing Page (Light Mode)
![Animals Listing Light](screenshots/animals-light.png)

### Item Details Page (Light Mode)
![Item Details Light](screenshots/details-light.png)

### Manage Dashboard (Light & Dark Mode)
![Manage Page Light](screenshots/manage-light.png)
![Manage Page Dark](screenshots/manage-dark.png)

### Vet Booking Page (Light Mode)
![Booking Page Light](screenshots/booking-light.png)
