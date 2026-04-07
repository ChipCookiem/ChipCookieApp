# ChipCookie

A Mobile App for Ordering Cookies and Coffee

## About

The ChipCookie mobile app is a mobile application that allows users to browse menu items, create/manage orders, and maintain user account information. The project also provides administrative functionality for managing menu items and tracking orders.

## Customer Features

- User registration.
- Viewing the menu.
- Viewing additional details about each item including an image and a nutrition label.
- Viewing and submitting reviews about an item.
- Placing and managing orders.
- Viewing and managing previous orders.
- Submitting feedback/questions about the app.

## Administative Features

- Viewing placed orders.
- Manipulating order status.
- Creating, editing, and deleting menu items.
- Hiding menu items from user view.
- Adding blockout times to stop orders from being placed at certain times.
- Viewing questions and feedback submitted by users.

---

## Installation

### Prerequisites

- Node.js (v18+).
- npm.
- Expo Go mobile app for real device testing (optional).
- Android Studio or Xcode for emulators (optional).
- An IDE like Visual Studio (optional) https://visualstudio.microsoft.com

1. Clone the repository
```bash 
git clone https://github.com/FaayzK/ChipCookie-CSC4996.git
cd chipcookie
```

2. Install dependencies (installs all dependencies listed in the package.json). 
```bash
npm install
```

3. Configure Environment Variables
Create a .env file with the following lines:
```bash
EXPO_PUBLIC_SUPABASE_URL=supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=supabase_public_anon_key
```

4. Start the Development Server
```bash
npx expo start
```
Scan the QR code in the terminal to open the project in Expo Go. To access a majority of the ChipCookie app's features, an account must be created inside the app. 

If running in an emulator, press a for Android or i to run on iOS. 

5. Run Tests
```bash
npm test
```

## Tech Stack

- React Native
- Expo
- Supabase
- TypeScript
- Jest + React Native Testing Library

## Contact
Maryam Kassem - chipcookieapp@gmail.com

## Project Link
https://github.com/FaayzK/ChipCookie-CSC4996