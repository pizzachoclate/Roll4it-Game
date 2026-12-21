#ifndef ROLL4IT_H
#define ROLL4IT_H

#define NAME 20
#define DICE 6
#define DIE_VALUE 0
#define DIE_STATUS 1
#define NO_COMMIT -1
#define CARD1_COMMIT 1
#define CARD2_COMMIT 2
#define CARD3_COMMIT 3
#define PLAY 1
#define QUIT 0
#define CARDS 3
#define CARD_DICE 4
#define CARD_POINTS 10
#define REQ_NOT_MET 0
#define REQ_MET 1
#define DIE_USED 1
#define SUCCESS 1
#define TRUE 1
#define FALSE 0
#define PLAYER1 1
#define PLAYER2 2
#define WIN 40
#define RULES 2
#define LEAD 3
#define EXIT 4
#define LINE 100
#define FIELDS 3
#define DATA 30
#define ZERO 0

typedef struct
{
    char player[NAME];
    int num;
    int score;
    int dice[DICE][2];
} Player;

void logo();
void sampleDice();
void sampleCard();
void play();
void randomCard();
void randomDice();
int rollDie();
void populateCard(int card[CARD_DICE]);
void printCards(int cardOne[CARD_DICE], int cardTwo[CARD_DICE], int cardThree[CARD_DICE]);
void rollDice(int dice[DICE][2]);
void printDice(int dice[DICE][2]);
void commitDie(int dieNum, int cardNum, int playerDice[DICE][2]);
void printCardStatus(int cardOne[CARD_DICE], int cardTwo[CARD_DICE], int cardThree[CARD_DICE], int playerDice[DICE][2]);
int selectDie();
int selectCard();
int rollAgain();
void reclaimDice(int playerDice[DICE][2], int cardNum);
int checkDice(int playerDice[DICE][2]);
void pickUpDice(int playerDice[DICE][2]);
int checkCardStatus(int cardOne[CARD_DICE], int cardTwo[CARD_DICE], int cardThree[CARD_DICE], int playerDice[DICE][2]);
int getDieStatus(int dieNum, int playerDice[DICE][2]);
int isGameOver(Player playerOne, Player playerTwo);
void printGameResults(Player playerOne, Player playerTwo);
int printMenu();
void printRules();
void readLeaderboardFile(void);
char *trim(char *str);

#endif
