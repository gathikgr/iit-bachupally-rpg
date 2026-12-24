import GameCanvas from "../components/GameCanvas";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#17251d] text-white p-6">
      <header className="max-w-6xl mx-auto mb-6">
        <h1 className="text-4xl font-bold tracking-wide">
          IIT BACHUPALLY RPG
        </h1>
        <p className="text-green-300 mt-2">
          a fictional representation of telangana's no. #1 college.
        </p>
      </header>

      <section className="max-w-6xl mx-auto">
        <GameCanvas />

        <p className="text-center mt-4 text-gray-300">
          WASD / Arrow Keys to Move · E to Interact
        </p>
      </section>
    </main>
  );
}
