# Calorie & Nutrition Tracker

A mobile application for tracking daily calorie intake, macronutrients, meals, and weight progress. The app includes local food databases, food search, barcode scanning, and nutrition tracking.

## Screenshots

![home](screenshots/home.jpg)
![entry](screenshots/entry.jpg)
![details](screenshots/details.jpg)
![progress](screenshots/progress.jpg)

## Tech Stack

- React Native
- Expo
- JavaScript
- Expo Router
- React Context API
- SQLite (expo-sqlite)
- React Native SVG

## Data Sources

### Open Food Facts

The application uses a filtered version of the Open Food Facts dataset. The original CSV dataset was filtered and converted into SQLite for local use.

- Source: [Open Food Facts](https://world.openfoodfacts.org/)
- License: [Open Database License (ODbL) v1.0](https://opendatacommons.org/licenses/odbl/1-0/)

### USDA FoodData Central

The application also uses food composition data from USDA FoodData Central, stored in a separate SQLite database.

- Source: [USDA FoodData Central](https://fdc.nal.usda.gov/)

## Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/Elenaeev/tracker-app-react-native.git
   ```

2. Navigate to the project directory:

   ```bash
   cd tracker-app-react-native
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the Expo development server:

   ```bash
   npx expo start
   ```

5. Run the application on a compatible device or emulator.

## Project Structure

```text
   src/
   ├── api/          # API client and endpoints
   ├── app/          # Screens and navigation
   ├── components/   # Reusable UI components
   ├── context/      # React Context providers
   ├── database/     # SQLite initialization and food search
   ├── repositories/ # Data access layer
   ├── utils/        # Calculations and helpers
   └── constants/    # Theme and app constants

   assets/
   ├── databases/    # USDA and Open Food Facts SQLite databases
   ├── fonts/
   └── images/
```
