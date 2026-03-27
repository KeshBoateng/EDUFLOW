export const loadHackathonDemo = () => {
  // Demo Tasks
  const demoTasks = [
    {
      id: Date.now() + 1,
      title: "Calculus III Problem Set",
      description: "Complete problems 1-15 from Chapter 7 on multivariable integration",
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days from now
      priority: "high",
      gradeWeight: 20,
      createdAt: new Date().toISOString()
    },
    {
      id: Date.now() + 2,
      title: "Physics Lab Report",
      description: "Submit formal lab report on pendulum motion analysis with graphs",
      dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 day from now
      priority: "high",
      gradeWeight: 15,
      createdAt: new Date().toISOString()
    },
    {
      id: Date.now() + 3,
      title: "English Essay Draft",
      description: "First draft of 2000-word essay on modern literature themes",
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days from now
      priority: "medium",
      gradeWeight: 25,
      createdAt: new Date().toISOString()
    },
    {
      id: Date.now() + 4,
      title: "Chemistry Quiz Study",
      description: "Review organic chemistry reactions for Friday quiz",
      dueDate: new Date(Date.now() + 0.5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 12 hours from now
      priority: "high",
      gradeWeight: 10,
      createdAt: new Date().toISOString()
    },
    {
      id: Date.now() + 5,
      title: "Computer Science Project",
      description: "Complete React component library for portfolio website",
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days from now
      priority: "low",
      gradeWeight: 30,
      createdAt: new Date().toISOString()
    }
  ];

  // Demo Resources
  const demoResources = [
    {
      id: Date.now() + 100,
      title: "Quantum Mechanics Lecture Notes",
      fileName: "quantum_mechanics.pdf",
      extractedText: "Quantum mechanics is a fundamental theory in physics that describes nature at the smallest scales of energy levels of atoms and subatomic particles. It is the foundation of all quantum physics including quantum chemistry, quantum field theory, quantum technology, and quantum information science. Classical physics, the physics existing before quantum mechanics, describes nature at ordinary (macroscopic) scale. Most theories in classical physics can be derived from quantum mechanics as an approximation valid at large (macroscopic) scale. Quantum mechanics differs from classical physics in that energy, momentum, angular momentum, and other quantities of a bound system are restricted to discrete values (quantization).",
      analysis: `Category: Physics Lecture Notes

Key Concepts:
1. Quantum mechanics fundamentals at atomic scales
2. Discrete energy levels and quantization
3. Relationship between classical and quantum physics

Knowledge Gaps:
- Students should understand wave-particle duality
- Mathematical foundations including Schrödinger equation
- Applications in quantum computing and technology`,
      uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      category: "Physics Lecture Notes",
      keyConcepts: [
        "Quantum mechanics fundamentals at atomic scales",
        "Discrete energy levels and quantization", 
        "Relationship between classical and quantum physics"
      ],
      knowledgeGaps: [
        "Students should understand wave-particle duality",
        "Mathematical foundations including Schrödinger equation",
        "Applications in quantum computing and technology"
      ]
    },
    {
      id: Date.now() + 101,
      title: "Data Structures and Algorithms",
      fileName: "data_structures.pdf",
      extractedText: "Data structures are a particular way of organizing and storing data in a computer so that it can be accessed and modified efficiently. More precisely, a data structure is a collection of data values, the relationships among them, and the functions or operations that can be applied to the data. Different kinds of data structures are suited to different kinds of applications, and some are highly specialized to specific tasks. For example, B-trees are particularly well-suited for implementation of databases, while compiler implementations usually use hash tables to look up identifiers. Data structures provide a means to manage large amounts of data efficiently for uses such as large databases and internet indexing services. Efficient data structures are key to designing efficient algorithms.",
      analysis: `Category: Computer Science

Key Concepts:
1. Data structure organization and efficiency
2. Specialized structures for specific applications
3. Relationship between data structures and algorithms

Knowledge Gaps:
- Students should know time complexity analysis (Big O notation)
- Memory management and space complexity
- Implementation details of common structures like trees and graphs`,
      uploadedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      category: "Computer Science",
      keyConcepts: [
        "Data structure organization and efficiency",
        "Specialized structures for specific applications",
        "Relationship between data structures and algorithms"
      ],
      knowledgeGaps: [
        "Students should know time complexity analysis (Big O notation)",
        "Memory management and space complexity",
        "Implementation details of common structures like trees and graphs"
      ]
    }
  ];

  // Store in localStorage
  localStorage.setItem('tasks', JSON.stringify(demoTasks));
  localStorage.setItem('resources', JSON.stringify(demoResources));

  // Trigger page reload to show demo data
  window.location.reload();
};

// Make it available globally
if (typeof window !== 'undefined') {
  window.loadHackathonDemo = loadHackathonDemo;
}
