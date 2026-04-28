import ComputersCanvas from "./ComputersCanvas";

const HeroSectionExample = () => {
  return (
    <section style={{ position: "relative", width: "100%", height: "100vh" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          top: 120,
          maxWidth: 1200,
          margin: "0 auto",
          padding: "0 24px",
          zIndex: 1,
          color: "white",
        }}
      >
        <h1 style={{ fontSize: 56, marginBottom: 12 }}>Hi, I am Your Name</h1>
        <p style={{ fontSize: 20, margin: 0 }}>I build interactive 3D web experiences.</p>
      </div>

      <ComputersCanvas />
    </section>
  );
};

export default HeroSectionExample;
