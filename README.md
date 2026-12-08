# 🏀 Bounce the Ball

A browser-based bouncing ball game built with [p5.js](https://p5js.org/). Control the racket with your mouse, keep the ball in play, dodge the moving walls, and chase a high score!

🎮 **Play now:** https://wyattmatt.github.io/bounce-the-ball/

## How to Play

1. Click the start screen to begin.
2. Move your mouse. The racket follows your cursor.
3. Bounce the ball with the racket to keep it from falling and to avoid hitting the walls.
4. Guide the ball through the gaps between walls to earn **points** (+1 for every wall passed).
5. If the ball hits a wall, the game ends and your **final score** is shown. Click the screen to play again.

## Features

- Ball physics: gravity, air friction, and bouncing off the screen edges
- Mouse-controlled racket, with bounces influenced by how fast the racket moves
- Randomly generated walls with gaps of varying height
- Teal walls with rounded corners
- Live score display and a game over screen with your final score

## Project Structure

```
bounce-the-ball/
├── index.html    # main page, loads p5.js and BMantul.js
├── BMantul.js    # game logic
├── README.md
└── LICENSE
```

## Run Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/wyattmatt/bounce-the-ball.git
   ```
2. Open `index.html` in your browser. No installation required.

## Built With

- HTML and JavaScript
- [p5.js](https://p5js.org/) 1.9.4

## License

This project is licensed under the [MIT License](https://github.com/wyattmatt/bounce-the-ball/blob/main/LICENSE).