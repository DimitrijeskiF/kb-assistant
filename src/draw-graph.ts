import { ragGraph } from "./graph/rag-graph";

console.log((await ragGraph.getGraphAsync()).drawMermaid());