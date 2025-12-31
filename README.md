# Food Order Frontend

This is the staff-facing frontend for the Food Order application, built with **Next.js 14**, **TypeScript**, and **Tailwind CSS**.

## Prerequisites

- Node.js 18+
- npm or yarn

## Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository_url>
    cd food-order-frontend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # or
    yarn install
    ```

3.  **Environment Setup:**
    Create a `.env.local` file in the root directory (optional, if you have environment variables):
    ```env
    NEXT_PUBLIC_API_URL=http://localhost:8000/api
    ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```

    Open [http://localhost:3000](http://localhost:3000) with your browser.

## Features

-   **Table Management:** View table status, merge tables, open new sessions.
-   **Ordering:** Add foods/drinks to active tables.
-   **Checkout:** Split bills by item or pay full amount.
-   **Responsive Design:** Optimized for both mobile and desktop.

## Project Structure

-   `app/`: App router pages and layouts.
-   `components/`: Reusable UI components.
-   `services/`: API integration services.
-   `utils/`: Helper functions.
