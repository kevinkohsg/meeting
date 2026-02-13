# Equity Analyst Meeting Prep Tool

## 1. Overview

This tool helps equity analysts prepare for company meetings by providing a brief, one-page summary of the most material drivers of the investment thesis. It identifies key historical trends and how they might progress in the future, and also highlights key concerns of investors.

The user, who is well-versed in the company, can upload recent quarterly results, research notes, or call transcripts to generate a concise, bullet-pointed summary for a quick reminder of the key points.

## 2. Design and Style

The application will feature a modern, clean, and professional design suitable for a financial analysis tool.

*   **Layout:** A simple, single-page interface with a clear call-to-action for file uploads. The analysis will be displayed in a well-structured and easy-to-read format.
*   **Color Palette:** A sophisticated and energetic color palette will be used. A dark theme will be the default, with deep purples and blues, accented by vibrant colors for interactive elements to create a "glow" effect.
*   **Typography:** Expressive and clear typography will be used to improve readability. Font sizes will be varied to emphasize key information, such as headlines and important metrics.
*   **Iconography:** Modern icons from Material-UI will be used to enhance usability and visual appeal.
*   **Components:** We will use the MUI component library to build the UI, including buttons, file uploaders, and cards for displaying information. Cards will have a soft, deep shadow to look "lifted."

## 3. Features & Implementation Plan

### 3.1. Core Features

*   **File Upload:** A prominent file upload section allowing users to upload documents (`.pdf`, `.txt`, `.docx`).
*   **Analysis Display:** A section to display the generated analysis in a structured, bullet-point format. Initially, this will be mock data.
*   **Responsive Design:** The application will be fully responsive and work on both desktop and mobile devices.

### 3.2. Implementation Steps

1.  **Install Dependencies:** Install `@mui/material`, `@emotion/react`, `@emotion/styled`, `react-router-dom`, and `@mui/icons-material`.
2.  **Project Structure:** Create a `src/components` folder for UI components and a `src/pages` folder for different views of the application.
3.  **Routing:** Set up `react-router-dom` in `App.tsx` to manage navigation.
4.  **Theming:** Create a custom MUI theme in a `src/theme.ts` file. The theme will define the color palette, typography, and component styles.
5.  **Home Page:** Create a `HomePage.tsx` component that will serve as the main page. It will contain the file upload component and the analysis display.
6.  **Header:** Create a `Header.tsx` component for the application title and navigation.
7.  **File Upload Component:** Create a `FileUpload.tsx` component with a styled file input and button.
8.  **Analysis Display Component:** Create an `AnalysisDisplay.tsx` component to show the summarized (mock) data.
9.  **Styling:** Apply global styles and use the MUI theme to style all components.
10. **Final Touches:** Add polishing touches like animations and hover effects to improve the user experience.
