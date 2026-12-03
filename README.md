# LAB 6 – Intégration MySQL et gestion asynchrone avec Node.js

API REST `product-api` construite avec Node.js, Express, `mysql2/promise`, `dotenv` et `express-validator` selon l'architecture **Routes – Controllers – Services – Repositories**.

## Structure du projet

```text
product-api/
├─ .env
├─ .env.example
├─ .gitignore
├─ package.json
├─ index.js
├─ Product API.postman_collection.json
├─ public/
│  └─ index.html
├─ sql/
│  ├─ create_database.sql
│  └─ seed_data.sql
├─ src/
│  ├─ config/db.js
│  ├─ routes/
│  │   ├─ productRoutes.js
│  │   └─ categoryRoutes.js
│  ├─ controllers/
│  │   ├─ productController.js
│  │   └─ categoryController.js
│  ├─ services/
│  │   ├─ productService.js
│  │   └─ categoryService.js
│  ├─ repositories/
│  │   ├─ productRepository.js
│  │   └─ categoryRepository.js
│  └─ middlewares/
│      ├─ validation.js
│      └─ errorHandler.js
└─ tests/
   └─ api.test.js
```

## Démarrage

```bash
npm start
```

- Console web interactive : `http://localhost:3000/`
- Santé MySQL : `GET http://localhost:3000/api/health`
- Produits : `http://localhost:3000/api/products`
- Recherche avancée : `http://localhost:3000/api/products/search`
- Création transactionnelle : `POST http://localhost:3000/api/products/with-category`
- Catégories : `http://localhost:3000/api/categories`

## Tests automatisés

```bash
npm test
```
