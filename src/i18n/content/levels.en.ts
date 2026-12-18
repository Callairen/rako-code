/** English level text: [goal, hint]. */
const L: Record<string, [string, string]> = {
  w1l1: [
    'Take Rako to the nest with 2 steps forward.',
    'Drag the "forward" block twice into the workspace and snap them together.',
  ],
  w1l2: ['Walk right, then turn down towards the nest.', 'After two steps forward you need a "turn right".'],
  w1l3: [
    'Collect the fish on the way, then reach the nest.',
    'The fish is ahead. Use "collect fish" while standing on it.',
  ],
  w1l4: [
    'Follow the winding path to the nest.',
    'It zig-zags: forward, turn, forward, turn. Watch the turn direction!',
  ],
  w1l5: [
    'Collect all the fish before entering the nest.',
    'Stop at every fish and grab it before moving on.',
  ],
  w1l6: ['Predict: which square will Rako stop on?', 'Run the program in your head, one block at a time.'],
  w1l7: [
    'This program has a bug. Fix it so Rako reaches the nest.',
    'Run it first and see which step goes wrong.',
  ],
  w1l8: [
    'Reach the nest using as few blocks as possible.',
    'Is there a step you can delete without changing the result?',
  ],
  w1l9: [
    'Find and fix the bug so every fish is collected.',
    'Look for the place Rako passes a fish without taking it.',
  ],
  w2l1: ['Use a repeat block to go forward 5 times.', 'Put "forward" inside the "repeat" block.'],
  w2l2: [
    'Collect every fish in the corridor with one loop.',
    'The repeating pattern: forward then collect. Repeat it!',
  ],
  w2l3: ['Get around the corner: repeat the same pattern.', 'Look for the part that repeats along the path.'],
  w2l4: ['Collect fish with a loop and save blocks!', 'One loop is enough when every round is the same.'],
  w2l5: [
    'Zig-zag pattern: repeat until the nest.',
    'The pattern is "forward, turn right, forward, turn left".',
  ],
  w2l6: ['Predict the result of this loop.', 'Count how many times the loop body runs.'],
  w2l7: ['A loop inside a loop! Collect all the fish.', 'The outer loop repeats a whole row.'],
  w2l8: ['Circle the coral ring with few blocks.', 'One side of the ring repeats four times.'],
  w2l9: ['Fix the loop that counts wrong.', 'Count again: how many repeats should there be?'],
  w3l1: ['Keep going until the nest, without counting steps.', 'Use "repeat until at nest".'],
  w3l2: ['If there is a fish here, collect it!', 'Put the "if fish here" block inside the loop.'],
  w3l3: ['Turn if the path ahead is blocked.', 'Use "if no path ahead".'],
  w3l4: ['Go forward if you can, otherwise turn.', 'The "if-else" block has two branches.'],
  w3l5: ['Collect fish while following the path.', 'Check for fish first, then move.'],
  w3l6: ['Follow the wall until you find the nest.', 'Always check right first: if there is a path, turn.'],
  w3l7: ['A maze! One program for every turn.', 'Combine a loop with "if-else".'],
  w3l8: ['Predict: where will Rako end up?', 'Follow each check the way Rako would.'],
  w3l9: ['This program is stuck. Fix the condition.', 'Check the "if" condition: is it right?'],
  w4l1: ['Draw a straight line of length 100.', 'Use the "move forward by" block with 100.'],
  w4l2: ['Draw the letter L.', 'A line, a 90 degree turn, another line.'],
  w4l3: ['Draw a square with a loop.', 'A square: 4 sides, 4 turns of 90°.'],
  w4l4: ['Draw a coloured triangle.', 'A triangle turns 120° at each corner.'],
  w4l5: ['Draw a star!', 'A five-pointed star turns 144°.'],
  w4l6: ['Draw a hexagon.', 'Six sides, turn 60° at each corner.'],
  w4l7: ['Draw a flower from a loop inside a loop.', 'Draw one petal, then rotate and repeat.'],
  w4l8: ['Draw a spiral with a growing variable.', 'Increase the variable each round so the line grows.'],
  w4l9: ['Predict the drawing this program makes.', 'Add up the total turning angle.'],
  w5l1: ['Make a function for one move, then call it.', 'Drag a "function A" block and fill in the move.'],
  w5l2: ['Use a function so you do not repeat blocks.', 'Call function A every time you need that move.'],
  w5l3: ['Use a variable to count fish.', 'Each time you collect a fish, add to the counter.'],
  w5l4: ['Build functions for a patterned path.', 'Functions can contain other blocks, including loops.'],
  w5l5: [
    'Functions with a parameter: different distances.',
    'A parameter is a number you can change at each call.',
  ],
  w5l6: ['Count fish with a variable and decide with "if".', 'Compare the variable with a number.'],
  w5l7: ['Reach the goal with as few blocks as possible.', 'Functions with parameters save a lot of blocks.'],
  w5l8: ['This function has a bug. Fix it!', 'Check the inside of the function: every block in it.'],
  w5l9: ['Draw a pattern with a function that has a parameter.', 'Change the parameter for different sizes.'],
  w6l1: ['Predict the result of this program.', 'Trace it step by step.'],
  w6l2: ['Find the bug in this program.', 'Run it and watch which step goes wrong.'],
  w6l3: ['Predict where Rako ends up.', 'Draw the path on paper if you need to.'],
  w6l4: ['Build a program with a loop and a condition.', 'Combine "repeat" with "if".'],
  w6l5: ['Count fish and make decisions.', 'A variable keeps your count.'],
  w6l6: ['Fix the program that got lost.', 'Check the turn condition and the stop condition.'],
  w6l7: ['A dark maze! Only glowing fish count.', 'Only collect the fish that glow.'],
  w6l8: ['Optimise with functions and loops.', 'Find the repeating pattern and turn it into a function.'],
  w6l9: [
    'Final challenge: combine everything!',
    'Loops, conditions, variables and functions are all allowed.',
  ],
};

export const levelsEn = {
  level: Object.fromEntries(Object.entries(L).map(([id, [goal, hint]]) => [id, { goal, hint }])),
  world: {
    '1': { hint2: 'Concept: a program runs in order, one block after another. Order decides the result.' },
    '2': { hint2: 'Concept: a loop runs the same blocks several times, so you do not need to copy blocks.' },
    '3': { hint2: 'Concept: "if" lets the program choose based on what is around Rako.' },
    '4': { hint2: "Concept: drawings are made of lines and turns. A shape's turns add up to 360°." },
    '5': {
      hint2:
        'Concept: a function stores a group of blocks under a name; a variable stores a number that can change.',
    },
    '6': {
      hint2:
        'Concept: debugging means tracing the program step by step and comparing with what you expected.',
    },
  },
};
