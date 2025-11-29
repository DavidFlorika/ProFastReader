export const sampleDocument = {
  documentId: "demo-1",
  title: "Sample Essay on Renewable Energy",
  originalText:
    "Renewable energy sources are transforming the global energy landscape.\n\nSolar and wind power have experienced rapid cost declines over the past decade.\n\nEnergy storage technologies are essential to balance variability in renewable generation.\n\nGrid modernization and smart infrastructure enable efficient distribution.\n\nPolicy frameworks and incentives accelerate adoption and investment.",
  paragraphs: [
    {
      id: 1,
      text: "Renewable energy sources are transforming the global energy landscape.",
      startPosition: 0,
      endPosition: 71,
    },
    {
      id: 2,
      text: "Solar and wind power have experienced rapid cost declines over the past decade.",
      startPosition: 73,
      endPosition: 151,
    },
    {
      id: 3,
      text: "Energy storage technologies are essential to balance variability in renewable generation.",
      startPosition: 153,
      endPosition: 236,
    },
    {
      id: 4,
      text: "Grid modernization and smart infrastructure enable efficient distribution.",
      startPosition: 238,
      endPosition: 313,
    },
    {
      id: 5,
      text: "Policy frameworks and incentives accelerate adoption and investment.",
      startPosition: 315,
      endPosition: 377,
    },
  ],
  sentences: [
    {
      id: 1,
      text: "Renewable energy sources are transforming the global energy landscape.",
      startPosition: 0,
      endPosition: 71,
    },
    {
      id: 2,
      text: "Solar and wind power have experienced rapid cost declines over the past decade.",
      startPosition: 73,
      endPosition: 151,
    },
    {
      id: 3,
      text: "Energy storage technologies are essential to balance variability in renewable generation.",
      startPosition: 153,
      endPosition: 236,
    },
    {
      id: 4,
      text: "Grid modernization and smart infrastructure enable efficient distribution.",
      startPosition: 238,
      endPosition: 313,
    },
    {
      id: 5,
      text: "Policy frameworks and incentives accelerate adoption and investment.",
      startPosition: 315,
      endPosition: 377,
    },
  ],
  summaries: {
    hierarchical: [
      {
        level: 1,
        type: "thesis",
        content:
          "Renewable energy is reshaping global power systems as falling costs, storage, and policy support align.",
        linkedSentences: [1, 2, 3, 4, 5],
        startPosition: 0,
        endPosition: 377,
        children: [
          {
            level: 2,
            type: "bigIdea",
            content: "Cost declines make solar and wind commercially competitive.",
            linkedSentences: [2],
            startPosition: 73,
            endPosition: 151,
            children: [
              {
                level: 3,
                type: "claim",
                content: "Rapid reductions lower barriers to large-scale deployment.",
                linkedSentences: [2],
                startPosition: 73,
                endPosition: 151,
                children: [
                  {
                    level: 4,
                    type: "point",
                    content: "Past decade saw steep price drops for solar and wind.",
                    linkedSentences: [2],
                    startPosition: 73,
                    endPosition: 151,
                  },
                ],
              },
            ],
          },
          {
            level: 2,
            type: "bigIdea",
            content: "Storage and grid upgrades are critical enablers.",
            linkedSentences: [3, 4],
            startPosition: 153,
            endPosition: 313,
            children: [
              {
                level: 3,
                type: "claim",
                content: "Storage smooths variability to stabilize supply.",
                linkedSentences: [3],
                startPosition: 153,
                endPosition: 236,
                children: [
                  {
                    level: 4,
                    type: "point",
                    content: "Balancing renewables relies on energy storage systems.",
                    linkedSentences: [3],
                    startPosition: 153,
                    endPosition: 236,
                  },
                ],
              },
              {
                level: 3,
                type: "claim",
                content: "Smart grids distribute renewable power efficiently.",
                linkedSentences: [4],
                startPosition: 238,
                endPosition: 313,
                children: [
                  {
                    level: 4,
                    type: "point",
                    content: "Modernized infrastructure enables efficient distribution.",
                    linkedSentences: [4],
                    startPosition: 238,
                    endPosition: 313,
                  },
                ],
              },
            ],
          },
          {
            level: 2,
            type: "bigIdea",
            content: "Policy drives acceleration and investment.",
            linkedSentences: [5],
            startPosition: 315,
            endPosition: 377,
            children: [
              {
                level: 3,
                type: "claim",
                content: "Incentives and standards spur market growth.",
                linkedSentences: [5],
                startPosition: 315,
                endPosition: 377,
                children: [
                  {
                    level: 4,
                    type: "point",
                    content: "Supportive policy accelerates adoption and spending.",
                    linkedSentences: [5],
                    startPosition: 315,
                    endPosition: 377,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
};
