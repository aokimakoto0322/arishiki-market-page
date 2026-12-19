"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

type VoiceItem = {
  id: string;
  label: string;
  /** public配下の音声ファイルパス（例: "/voices/mio_01.mp3"） */
  src?: string;
};

type Character = {
  id: string;
  name: string;
  ruby: string;
  role: string;
  cv: string;
  cvTwitterUrl?: string;
  description: string;
  voices: VoiceItem[];
  badgeClass: string;
  activeTabClass: string;
  dotClass: string;
  glowClass: string;
  voiceActiveClass: string;
  voiceHoverClass: string;
};

const characters: Character[] = [
  {
    id: "mio",
    name: "小湊 美桜",
    ruby: "こみなと みお",
    role: "幼馴染 / 生徒会長",
    cv: "〇〇",
    cvTwitterUrl: "https://x.com/",
    description:
      "才色兼備で全校生徒の憧れ。生徒会長でもある主人公の幼馴染。",
    voices: [
      { id: "mio-1", label: "ボイス 1", src: "" },
      { id: "mio-2", label: "ボイス 2", src: "" },
      { id: "mio-3", label: "ボイス 3", src: "" },
    ],
    badgeClass: "text-pink-300 border-pink-400/40 bg-pink-400/10",
    activeTabClass:
      "border-pink-400 bg-pink-400/15 text-white shadow-[0_0_20px_rgba(244,114,182,0.2)]",
    dotClass: "bg-pink-400",
    glowClass: "border-pink-400/30",
    voiceActiveClass: "border-pink-400 bg-pink-400/20 text-pink-200",
    voiceHoverClass: "hover:border-pink-400/60 hover:text-pink-200",
  },
  {
    id: "ema",
    name: "高宮 依茉",
    ruby: "たかみや えま",
    role: "クラスメイト / ギャル系",
    cv: "〇〇",
    cvTwitterUrl: "https://x.com/",
    description:
      "天真爛漫。誰からも愛される(?)ギャル系クラスメイト。",
    voices: [
      { id: "ema-1", label: "ボイス 1", src: "" },
      { id: "ema-2", label: "ボイス 2", src: "" },
      { id: "ema-3", label: "ボイス 3", src: "" },
    ],
    badgeClass: "text-amber-300 border-amber-400/40 bg-amber-400/10",
    activeTabClass:
      "border-amber-400 bg-amber-400/15 text-white shadow-[0_0_20px_rgba(251,191,36,0.2)]",
    dotClass: "bg-amber-400",
    glowClass: "border-amber-400/30",
    voiceActiveClass: "border-amber-400 bg-amber-400/20 text-amber-200",
    voiceHoverClass: "hover:border-amber-400/60 hover:text-amber-200",
  },
];

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 60 : -60,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -60 : 60,
    opacity: 0,
  }),
};

export default function CharacterInfo() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const activeCharacter = characters[activeIndex];

  const stopVoice = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayingVoiceId(null);
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const selectCharacter = (nextIndex: number) => {
    if (nextIndex === activeIndex) return;
    stopVoice();
    setVoiceNotice(null);
    setDirection(nextIndex > activeIndex ? 1 : -1);
    setActiveIndex(nextIndex);
  };

  const goNext = () => {
    stopVoice();
    setVoiceNotice(null);
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % characters.length);
  };

  const goPrev = () => {
    stopVoice();
    setVoiceNotice(null);
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + characters.length) % characters.length);
  };

  const handleVoiceClick = (voice: VoiceItem) => {
    setVoiceNotice(null);

    // 同じボイスを押した場合は停止
    if (playingVoiceId === voice.id) {
      stopVoice();
      return;
    }

    stopVoice();

    if (!voice.src) {
      setVoiceNotice(`${voice.label} は準備中です`);
      return;
    }

    const audio = new Audio(voice.src);
    audioRef.current = audio;
    setPlayingVoiceId(voice.id);

    audio.onended = () => {
      setPlayingVoiceId(null);
      audioRef.current = null;
    };
    audio.onerror = () => {
      setPlayingVoiceId(null);
      audioRef.current = null;
      setVoiceNotice(`${voice.label} の再生に失敗しました`);
    };

    audio.play().catch(() => {
      setPlayingVoiceId(null);
      audioRef.current = null;
    });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    // 縦スクロールを邪魔せず、明確な横スワイプ時のみ切り替え
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  return (
    <section className="flex w-full flex-col items-center justify-center bg-zinc-900 dark:bg-black px-4 py-16 md:py-24 text-white dark:text-zinc-50">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1.0, ease: "easeOut" }}
        className="flex flex-col items-center justify-center text-center max-w-4xl w-full"
      >
        {/* サブタイトル */}
        <span className="text-sm md:text-base font-semibold tracking-widest text-yellow-400 mb-3 uppercase">
          キャラクター紹介
        </span>

        {/* ディバイダー（装飾線） */}
        <div className="w-12 h-1 bg-yellow-400 rounded-full mb-8"></div>

        {/* キャラ切り替えタブ */}
        <div
          role="tablist"
          aria-label="キャラクター選択"
          className="flex flex-wrap items-center justify-center gap-3 md:gap-4 mb-8 w-full"
        >
          {characters.map((character, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={character.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => selectCharacter(index)}
                className={`flex items-center gap-3 px-4 py-2.5 md:px-6 md:py-3 rounded-full border transition-all duration-300 cursor-pointer ${
                  isActive
                    ? character.activeTabClass
                    : "border-zinc-700/70 bg-zinc-800/40 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200"
                }`}
              >
                {/* アイコン枠（顔アイコンができたら Image に差し替え可能） */}
                <span className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-zinc-900/80 border border-zinc-600/60 flex items-center justify-center shrink-0">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      isActive ? character.dotClass : "bg-zinc-600"
                    }`}
                  />
                </span>
                <span className="text-sm md:text-base font-bold tracking-wider">
                  {character.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* キャラクター詳細カード（横スワイプ対応） */}
        <div
          className="relative w-full overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={activeCharacter.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35, ease: "easeOut" }}
              className={`flex flex-col md:flex-row items-stretch bg-zinc-800/50 backdrop-blur border ${activeCharacter.glowClass} rounded-2xl overflow-hidden text-left shadow-xl`}
            >
              {/* 立ち絵プレースホルダー（縦長で大きく表示。画像ができたら Image に差し替え可能） */}
              <div className="w-full md:w-5/12 aspect-[3/4] bg-zinc-900/80 border-b md:border-b-0 md:border-r border-zinc-700/50 flex flex-col items-center justify-center text-zinc-500 shrink-0">
                <svg
                  className="w-16 h-16 mb-3 text-zinc-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                  />
                </svg>
                <span className="text-xs tracking-widest uppercase">
                  Coming Soon
                </span>
              </div>

              {/* キャラクター詳細 */}
              <div className="flex flex-col justify-center p-6 md:p-10 flex-1">
                {/* 役割タグ */}
                <span
                  className={`self-start text-xs font-semibold tracking-wider px-3 py-1 rounded-full border mb-4 ${activeCharacter.badgeClass}`}
                >
                  {activeCharacter.role}
                </span>

                {/* キャラクター名・読み仮名・CV */}
                <div className="border-b border-zinc-700/50 pb-4 mb-5">
                  <p className="text-xs md:text-sm text-yellow-400 tracking-widest mb-1">
                    {activeCharacter.ruby}
                  </p>
                  <h3 className="text-3xl md:text-4xl font-bold text-zinc-100">
                    {activeCharacter.name}
                  </h3>

                  {/* CV + X(Twitter)リンク */}
                  <div className="flex items-center gap-3 mt-3">
                    <span className="text-sm md:text-base font-medium text-zinc-300 tracking-wide">
                      <span className="text-yellow-400 font-semibold mr-1.5">CV:</span>
                      {activeCharacter.cv}
                    </span>
                    {activeCharacter.cvTwitterUrl && (
                      <a
                        href={activeCharacter.cvTwitterUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${activeCharacter.name} CV ${activeCharacter.cv} のX(Twitter)`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-zinc-900/80 border border-zinc-700/80 text-zinc-200 hover:text-white hover:border-zinc-400 transition-colors"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                          aria-hidden="true"
                        >
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                        </svg>
                      </a>
                    )}
                  </div>
                </div>

                {/* 紹介文 */}
                <p className="text-base md:text-lg text-zinc-300 leading-relaxed font-light mb-6">
                  {activeCharacter.description}
                </p>

                {/* サンプルボイス */}
                <div>
                  <p className="text-xs font-semibold tracking-widest text-zinc-400 uppercase mb-3">
                    Sample Voice
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {activeCharacter.voices.map((voice) => {
                      const isPlaying = playingVoiceId === voice.id;
                      return (
                        <button
                          key={voice.id}
                          type="button"
                          onClick={() => handleVoiceClick(voice)}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-all duration-200 cursor-pointer ${
                            isPlaying
                              ? activeCharacter.voiceActiveClass
                              : `border-zinc-700/80 bg-zinc-900/70 text-zinc-200 ${activeCharacter.voiceHoverClass}`
                          }`}
                        >
                          {isPlaying ? (
                            <svg
                              className="w-4 h-4 shrink-0"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                            >
                              <path d="M6 6h12v12H6z" />
                            </svg>
                          ) : (
                            <svg
                              className="w-4 h-4 shrink-0"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                            >
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          )}
                          <span>{voice.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  {voiceNotice && (
                    <p className="text-xs text-zinc-400 mt-2">{voiceNotice}</p>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 下部ナビゲーション（前後ボタン＋ドットインジケーター） */}
        <div className="flex items-center justify-center gap-6 mt-6">
          <button
            type="button"
            onClick={goPrev}
            aria-label="前のキャラクター"
            className="w-10 h-10 rounded-full border border-zinc-700/70 bg-zinc-800/60 hover:bg-zinc-700/80 text-zinc-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <div className="flex items-center gap-2.5">
            {characters.map((character, index) => (
              <button
                key={character.id}
                type="button"
                onClick={() => selectCharacter(index)}
                aria-label={`${character.name}を表示`}
                className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  index === activeIndex
                    ? `w-7 ${character.dotClass}`
                    : "w-2.5 bg-zinc-600 hover:bg-zinc-500"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="次のキャラクター"
            className="w-10 h-10 rounded-full border border-zinc-700/70 bg-zinc-800/60 hover:bg-zinc-700/80 text-zinc-200 flex items-center justify-center transition-colors cursor-pointer"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>

        <p className="text-xs text-zinc-500 mt-3 md:hidden">
          左右にスワイプして切り替えできます
        </p>
      </motion.div>
    </section>
  );
}
