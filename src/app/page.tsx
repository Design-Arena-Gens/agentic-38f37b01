"use client";

import Board from "@/app/components/board";

const Page = () => {
  return (
    <main className="relative mx-auto flex min-h-screen max-w-[1400px] flex-col gap-10 px-4 pb-24 pt-16 sm:px-8">
      <header className="flex flex-col gap-3">
        <p className="text-sm uppercase tracking-[0.4em] text-accent">
          Flowspace
        </p>
        <h1 className="text-4xl font-semibold text-white sm:text-5xl">
          Operate with clarity.
        </h1>
        <p className="max-w-xl text-lg text-white/60">
          Visualize work across teams, move cards with fluid motion, and keep
          everyone aligned around outcomes.
        </p>
      </header>
      <Board />
    </main>
  );
};

export default Page;
