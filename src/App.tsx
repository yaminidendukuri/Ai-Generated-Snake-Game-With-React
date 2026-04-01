/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-[#050505] text-[#00ffff] font-sans overflow-hidden flex flex-col relative">
      {/* Background Effects */}
      <div className="scanlines" />
      <div className="static-noise" />

      {/* Header */}
      <header className="w-full p-8 text-center border-b-4 border-[#ff00ff] bg-black relative z-10 screen-tear">
        <h1 
          className="text-4xl md:text-6xl font-mono text-[#00ffff] glitch-text inline-block" 
          data-text="SYS.OP // SNAKE_PROTOCOL"
        >
          SYS.OP // SNAKE_PROTOCOL
        </h1>
        <p className="text-[#ff00ff] mt-4 text-2xl tracking-widest uppercase blink">
          INITIALIZING GLITCH SEQUENCE...
        </p>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto p-4 md:p-8 flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-24 relative z-10">
        {/* Game Section */}
        <div className="flex-1 flex justify-center w-full max-w-2xl">
          <SnakeGame />
        </div>

        {/* Music Player Section */}
        <div className="w-full lg:w-96 flex-shrink-0">
          <MusicPlayer />
        </div>
      </main>
    </div>
  );
}
