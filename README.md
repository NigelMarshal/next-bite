# NextBite

NextBite is a demo POC Next.js app for sharing and discovering home-cooked meals. Built with Next.js 16, React 19 and SQLite, it lets users browse recipes and upload their own.

## Features

- Browse a grid of meals shared by the community  
- View detailed recipes with images and instructions  
- Share your own meal with image upload  
- Read the community page  
- Works on a phone and on a desktop  

## Getting Started

You need Node 22 or newer.

### Installation

1. Clone the repository  
   ```sh
   git clone https://github.com/NigelMarshal/next-bite.git
   cd next-bite
   ```

2. Install dependencies  
   ```sh
   npm install
   ```

The first start or build makes the database `meals.db` with the sample meals. To reset it, stop the app, delete the file and create it again:  
```sh
rm meals.db
node initdb.js
```

Shared meals are kept in `meals.db` and their photos in `uploads/`, both on the disk of the server and not in git. A host without a lasting disk loses them.

### Running the App

Start the development server:  
```sh
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```sh
npm run build
npm start
```

The build downloads the fonts from Google and needs an internet connection.

### Tests

The tests share a meal on the built app, so build it first. They keep their data in a temporary folder.  
```sh
npm run build
npm test
```

## Project Structure

- `app/` – Next.js app directory (pages, layouts, styles)  
- `components/` – Reusable React components  
- `lib/` – Server actions and database logic  
- `assets/` – Static images for meals and icons  
- `public/` – Photos of the sample meals  
- `test/` – Tests  
- `uploads/` – Photos of shared meals, made by the app  
- `meals.db` – SQLite database, made by the app  

## Technologies Used

- [Next.js](https://nextjs.org/) 16  
- [React](https://react.dev/) 19  
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3)  
- [slugify](https://github.com/simov/slugify)  
