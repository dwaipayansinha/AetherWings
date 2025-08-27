# Aether Wings

## Game Description

Aether Wings is a fast-paced, 2D side-scrolling obstacle avoidance game. The player controls a futuristic dino-spaceship, flying at a constant speed from left to right through a dynamic environment filled with trees and buildings. The objective is to survive for one minute in each level by skillfully maneuvering the ship up and down to avoid collisions. The game features multiple levels of increasing difficulty, a scoring system, and strategic speed controls that allow players to accelerate, decelerate, and even pause the game timer by stopping completely.

## Technology Used

The game is built entirely with web-native technologies, making it lightweight and playable in any modern web browser:

*   **HTML:** Provides the basic structure of the game, including the canvas element and UI buttons.
*   **CSS:** Styles the game's layout, UI elements, and end-of-level screens for a clean and intuitive user experience.
*   **JavaScript:** Powers all the core game logic, including:
    *   Rendering graphics on the HTML5 Canvas.
    *   Player movement and speed control.
    *   Procedural generation of randomized obstacles.
    *   Collision detection.
    *   Game state management for levels, scoring, and timers.

## File Structure

The project is organized into a few key files:

*   `index.html`: The main entry point for the game. It sets up the HTML structure, links the stylesheet and the game script, and contains the `<canvas>` element where the game is rendered.
*   `style.css`: Contains all the styling rules for the game's presentation, including the layout of the main page and the appearance of the UI elements like buttons and end-level screens.
*   `game.js`: The heart of the game. This script manages everything from asset loading and game state to the main game loop and player controls. It includes configurations for each level's difficulty and speed.
*   `/assets`: This directory contains all the image files used in the game, including the player's spaceship, various building types, trees, and the background clouds.

## How to Play

1.  **Start the Game:** Open the `index.html` file in your web browser.
2.  **Loading:** The game will first load all necessary assets. You will see a "Loading assets..." message.
3.  **Begin:** Once loading is complete, click the "Start Game" button.
4.  **Countdown:** A 5-second countdown will appear on the screen to give you time to get ready.
5.  **Controls:**
    *   **Up Arrow:** Move the spaceship up.
    *   **Down Arrow:** Move the spaceship down.
    *   **Right Arrow (Hold):** Accelerate the spaceship. The longer you hold it, the faster you go.
    *   **Left Arrow (Hold):** Decelerate the spaceship. You can slow down to a complete stop (speed 0).
    *   **Release Accelerator/Decelerator:** When you release the right or left arrow keys, the ship will gradually return to its normal base speed for that level.
6.  **Pausing the Timer:** When your ship's speed is 0, the level timer will pause, allowing you to strategize.
7.  **Objective:** Survive for 60 seconds to complete the level. Each pair of obstacles you successfully pass earns you 1 point.
8.  **Progression:** After completing a level, you will be presented with options to proceed to the next level, replay the current one, or restart the game from the beginning.
