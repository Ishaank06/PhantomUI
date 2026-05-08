# 👻 Phantom UI

**A Next.js "Gesture OS" Web Portal**

Phantom UI is a high-performance, standalone Next.js web application that transforms your device into a fully functional "Gesture OS". By utilizing advanced computer vision via MediaPipe, it enables seamless, hands-free interaction through persistent, global gesture tracking.

---

## 🚀 Features

- **Global Gesture Tracking**: Powered by MediaPipe Vision, translating hand movements into fluid UI controls.
- **Integrated Mini-Apps**: Navigate seamlessly between native applications, including:
  - 📺 **YouTube Player**: Control playback, volume, and navigation with gestures.
  - 🎬 **Local Video Player**: Interact with local media files completely hands-free.
  - 📄 **Text Viewer**: Scroll and read documents effortlessly without touching your device.
- **Smooth & Responsive**: Utilizes Kalman filtering for precise motion tracking and Framer Motion for beautiful, fluid UI animations.
- **Standalone Architecture**: Fully transitioned from a restricted Chrome extension to a secure, globally accessible Next.js web environment.

## 🛠️ Technology Stack

- **Core Framework**: [Next.js](https://nextjs.org/) (App Router)
- **UI & Animations**: [React](https://react.dev/), [Tailwind CSS v4](https://tailwindcss.com/), [Framer Motion](https://www.framer.com/motion/), [Lucide React](https://lucide.dev/)
- **Computer Vision Engine**: [@mediapipe/tasks-vision](https://developers.google.com/mediapipe)
- **Tracking Algorithm**: [kalmanjs](https://github.com/wouterbulten/kalmanjs)

## 📦 Getting Started

### Prerequisites

Make sure you have Node.js and npm installed on your local machine.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/shiven9500/phantom-ui.git
   cd phantom-ui
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to experience the Gesture OS.

## 💡 Usage

Once the application is running, ensure you grant the necessary camera permissions. Hold your hand in view of the webcam, follow the on-screen calibration instructions, and start navigating the interface natively.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/shiven9500/phantom-ui/issues).

## 📄 License

This project is licensed under the MIT License.
