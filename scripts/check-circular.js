import madge from "madge";

const result = await madge(["src/main.ts"], {
  tsConfig: "./tsconfig.app.json",
  detectiveOptions: {
    ts: {
      skipTypeImports: true,
      skipAsyncImports: true,
    },
    fileExtensions: ["ts", "js"],
    graphVizPath: "src/",
    graphVizOptions: {
      G: {
        beautify: true,
        rankdir: "LR",
        cluster: true,
        splines: true,
      },
    },
  },
});

const isCircular = result.circular();

if (isCircular) {
  console.log("==============================================================");
  console.error("================ Circular dependency detected ================");
  console.log("==============================================================");
  console.log(result.circular());
  console.log("==============================================================");
  const circularOnly = true;
  await result.image("circular-deps.svg", circularOnly);
} else {
  console.log("==============================================================");
  console.log("============== No circular dependency detected ================");
  console.log("==============================================================");
}
