#!/usr/bin/env node
import { Command } from 'commander';
import inquirer from 'inquirer';
import chalk from 'chalk';
import { HumanMessage } from "@langchain/core/messages";
import { graph } from './agent/graph.js';
import config from './config/config.js';
import { saveSession, listSessions, loadSession } from './utils/persistence.js';
import { v4 as uuidv4 } from 'uuid';

const program = new Command();

program
  .name('debug-agent')
  .description('Intelligent Debugging Assistant CLI')
  .version('1.0.0');

program
  .command('diagnose')
  .description('Start an interactive diagnosis session')
  .action(async () => {
    console.log(chalk.blue.bold('🤖 Debug Agent Initialized'));
    console.log(chalk.gray(`Connected to ZenMux (${config.MODEL_NAME})`));

    // Session Selection
    const { sessionAction } = await inquirer.prompt([
      {
        type: 'list',
        name: 'sessionAction',
        message: 'Select session mode:',
        choices: [
          { name: 'Start New Session', value: 'new' },
          { name: 'Load Previous Session', value: 'load' }
        ]
      }
    ]);

    let sessionId = uuidv4();
    let initialMessages: any[] = [];
    let initialQuery = '';

    if (sessionAction === 'load') {
      const sessions = listSessions();
      if (sessions.length === 0) {
        console.log(chalk.yellow('No previous sessions found. Starting a new one.'));
      } else {
        const { selectedSessionId } = await inquirer.prompt([
          {
            type: 'list',
            name: 'selectedSessionId',
            message: 'Choose a session to resume:',
            choices: sessions.map(s => ({
              name: `${new Date(s!.updatedAt).toLocaleString()} - ${s!.preview}`,
              value: s!.id
            }))
          }
        ]);
        sessionId = selectedSessionId;
        try {
          initialMessages = loadSession(sessionId);
          console.log(chalk.green(`\n📂 Loaded session: ${sessionId}`));
          
          // Display last few messages for context
          const lastMsgs = initialMessages.slice(-2);
          lastMsgs.forEach(msg => {
             const role = msg._getType() === 'human' ? 'You' : 'Assistant';
             console.log(chalk.gray(`[${role}]: ${msg.content.substring(0, 100)}...`));
          });
          
        } catch (e) {
          console.error(chalk.red('Failed to load session, starting fresh.'));
          sessionId = uuidv4();
        }
      }
    }

    if (initialMessages.length === 0) {
        const response = await inquirer.prompt([
        {
            type: 'input',
            name: 'initialQuery',
            message: 'Describe the problem you are facing:',
            validate: (input) => input.trim() !== '' ? true : 'Please enter a description.',
        },
        ]);
        initialQuery = response.initialQuery;
    }

    console.log(chalk.yellow('\n🔍 Analyzing... Please wait while I gather data from Grafana, SkyWalking, and Logs.\n'));

    try {
      let currentState;
      
      if (initialMessages.length > 0) {
          // Resuming session
          // We need to reinject the state. 
          // Since our graph is stateless (in-memory), we pass the full history.
          const inputs = {
              messages: initialMessages
          };
          // We invoke with existing history. The model might respond to the last message if it was human,
          // or if the last message was AI, we might just be setting state.
          // Ideally we should prompt user if the last message was AI.
          
          // Optimization: If last message was AI, ask user for next input immediately.
          // If last message was Human, invoke graph.
          
          const lastMsg = initialMessages[initialMessages.length - 1];
          if (lastMsg._getType() === 'ai') {
              currentState = { messages: initialMessages };
              // Skip initial invoke, go to loop
          } else {
              currentState = await graph.invoke(inputs);
          }
      } else {
          // New session
          const inputs = {
              messages: [new HumanMessage(initialQuery)],
          };
          currentState = await graph.invoke(inputs);
      }
      
      while (true) {
          // Save state after every turn
          saveSession(sessionId, currentState.messages);

          const lastMessage = currentState.messages[currentState.messages.length - 1];
          if (lastMessage._getType() === 'ai') {
              console.log(chalk.white.bold('\n--- Assistant Response ---\n'));
              console.log(lastMessage.content);
              console.log(chalk.white.bold('\n-------------------------\n'));
          }

          const { nextAction } = await inquirer.prompt([
              {
                  type: 'list',
                  name: 'nextAction',
                  message: 'What would you like to do next?',
                  choices: [
                      { name: 'Continue conversation', value: 'continue' },
                      { name: 'Mark problem as resolved', value: 'resolved' },
                      { name: 'Exit', value: 'exit' }
                  ]
              }
          ]);

          if (nextAction === 'resolved' || nextAction === 'exit') {
              console.log(chalk.green.bold('\n👋 Session ended.'));
              break;
          }

          const { followUp } = await inquirer.prompt([
              {
                  type: 'input',
                  name: 'followUp',
                  message: 'Your response:',
                  validate: (input) => input.trim() !== '' ? true : 'Please enter a response.'
              }
          ]);

          console.log(chalk.yellow('\n🔍 Analyzing... \n'));

          const nextInputs = {
              messages: [...currentState.messages, new HumanMessage(followUp)]
          };
          
          currentState = await graph.invoke(nextInputs);
      }

    } catch (error: any) {
      console.error(chalk.red('\n❌ Error during analysis:'), error.message);
    }
  });

program.parse(process.argv);
