/* Reference content for Culture Navigator. Mediation experiences are NOT here:
   they live in the artifact's database (see README.md). */

/* lo = left end of the scale (1), hi = right end (5). {lo} and {hi} are replaced by the side nearer each end. */
const DIMS = [
 {id:"communicating", name:"Communicating", lo:"Explicit", hi:"Between the lines",
  clash:"The more explicit side ({lo}) takes words at face value and wants things spelled out. The more implicit side ({hi}) expects the listener to catch what was hinted at, and can hear repetition as talking down.",
  sign:"One party says “they never told me”. The other says “I made it perfectly clear”.",
  move:"Restate each key point in plain words and present it as your need as mediator, so nobody is singled out for being unclear.",
  ask:"What did you hope the other person would understand without you having to say it?",
  meLo:"You say what you mean and expect others to do the same.", meHi:"You rely on context and tone, and expect others to pick up on them.", meMid:"You switch between spelling things out and trusting the context."},
 {id:"feedback", name:"Giving Feedback", lo:"Direct criticism", hi:"Softened criticism",
  clash:"The more direct side ({lo}) sees frank criticism as honest and useful. The more indirect side ({hi}) wraps it in positives or gives it privately, and can feel publicly humiliated by bluntness.",
  sign:"The word “disrespect” appears, while the other party is surprised to have caused offence.",
  move:"Hear criticism in separate meetings first. Then help each party phrase it as an effect on them, not a judgement of the other.",
  ask:"When someone is unhappy with your work, how do you want to find out?",
  meLo:"You give criticism plainly and prefer to receive it that way.", meHi:"You soften criticism and watch closely for how it lands.", meMid:"You adjust how frank you are to the person in front of you."},
 {id:"persuading", name:"Persuading", lo:"Principles first", hi:"Practice first",
  clash:"The principles-first side ({lo}) wants the reasoning before the conclusion. The practice-first side ({hi}) wants the proposal, then the reasons if needed.",
  sign:"One party calls the other “vague and theoretical”, and gets “superficial” in return.",
  move:"Agree on the order of the discussion. Give the shared principle in one sentence, then move to the concrete proposal.",
  ask:"To trust a solution, do you first need to understand why it is right, or see that it works?",
  meLo:"You build the reasoning before you reach the conclusion.", meHi:"You start with the proposal and add the reasons when asked.", meMid:"You mix reasoning and practical examples."},
 {id:"leading", name:"Leading", lo:"Egalitarian", hi:"Hierarchical",
  clash:"The more egalitarian side ({lo}) speaks to anyone at any level. The more hierarchical side ({hi}) expects rank to be respected, and can read a skipped level as an insult.",
  sign:"The dispute is about who was copied, who was consulted, or who was invited to the room.",
  move:"Ask before the session how each person wants to be addressed, seated and introduced. Check whether someone senior has to approve the agreement.",
  ask:"Who needs to be informed or respected for this agreement to hold?",
  meLo:"You treat rank as a detail and speak to people at any level.", meHi:"You respect rank and expect the right people to be involved.", meMid:"You respect roles without being bound by them."},
 {id:"deciding", name:"Deciding", lo:"By consensus", hi:"By the person in charge",
  clash:"The consensus side ({lo}) takes time to involve everyone, then treats the decision as fixed. The top-down side ({hi}) decides quickly, and may adjust the decision later.",
  sign:"One party says “it was decided”. The other says “nobody asked us”, or “that was only a first version”.",
  move:"Write down what kind of decision each point is: final, on trial, or still open. Set a review date.",
  ask:"When you say something is decided, can it still change?",
  meLo:"You want everyone on board before the decision is made.", meHi:"You are comfortable with one person deciding, and moving on.", meMid:"You choose between consultation and speed case by case."},
 {id:"trusting", name:"Trusting", lo:"Through the work", hi:"Through the relationship",
  clash:"The task-based side ({lo}) trusts people who deliver. The relationship-based side ({hi}) trusts people they know, and can find a quick start on the agenda cold.",
  sign:"One party complains about wasted time. The other says “they never even asked how I was”.",
  move:"Open with real personal time: coffee, a meal, a separate conversation. Explain its purpose to the party that wants to start straight away.",
  ask:"What would show you that this person can be trusted again?",
  meLo:"You trust people when their work is reliable.", meHi:"You trust people once you know them personally.", meMid:"You need both good work and a personal connection."},
 {id:"disagreeing", name:"Disagreeing", lo:"Open debate", hi:"Protects harmony",
  clash:"The confrontational side ({lo}) sees open disagreement as healthy. The harmony-protecting side ({hi}) sees it as a threat to the relationship, and may go silent or say yes without agreeing.",
  sign:"There is a loud party and a silent one, and an agreement in the room that nobody applies afterwards.",
  move:"Do not read silence as consent. Use separate meetings, written input, or let a third person voice the objection.",
  ask:"If you disagreed with this proposal, how would I know?",
  meLo:"You enjoy open debate and do not take it personally.", meHi:"You protect the relationship and raise disagreement carefully.", meMid:"You debate openly when the relationship can bear it."},
 {id:"scheduling", name:"Scheduling", lo:"Fixed time", hi:"Flexible time",
  clash:"The fixed-time side ({lo}) reads lateness as a lack of respect. The flexible-time side ({hi}) puts the person or the emergency in front of them before the plan.",
  sign:"Arguments about deadlines and late replies cover a deeper question: “do I matter to you?”",
  move:"Separate real deadlines from preferred dates. Agree what each person does when a date will slip.",
  ask:"When a deadline is missed, what does it say to you about the other person?",
  meLo:"You plan in order and expect dates to hold.", meHi:"You adapt the plan to what and who comes up.", meMid:"You keep the important dates and flex on the rest."}
];

/* Directional estimates on a 1-5 scale, in the order of DIMS. null = no usable placement.
   They follow the general patterns of Erin Meyer's framework. They are not her published scores.
   Third item true = thinner basis: country not commonly placed in that framework. */
const COUNTRIES = {
 DZ:["Algeria",[4,3.5,null,4,4,4.5,3,4],true], AR:["Argentina",[3,3.5,2.5,3.5,3.5,4,3,4]], AU:["Australia",[1,3,4.5,1.5,3,1.5,3,2]],
 BR:["Brazil",[3,4,2.5,3.5,4,4.5,4,4]], CA:["Canada",[1,3.5,4.5,2,3,1.5,3,1.5]], CN:["China",[5,4.5,null,4.5,4.5,5,4.5,4]],
 DK:["Denmark",[1.5,1.5,3,1,2,1,2,1.5]], EG:["Egypt",[4.5,4,null,4.5,4.5,4.5,3.5,4.5],true], FR:["France",[3.5,1.5,1.5,3.5,4,3,1,3]],
 DE:["Germany",[1.5,1,2,3,2,1.5,1,1]], IN:["India",[4.5,4,null,4.5,4.5,5,4,5]], ID:["Indonesia",[5,5,null,4.5,4,4.5,5,4.5]],
 IL:["Israel",[2,1,null,1.5,3,3,1,3]], IT:["Italy",[3.5,2,1,3.5,4,3.5,2,3.5]], CI:["Ivory Coast",[4,4,null,4.5,4,4.5,4,4.5],true],
 JP:["Japan",[5,5,null,5,1,4,5,1]], KE:["Kenya",[4.5,4,null,4,4,4.5,4,5]], LB:["Lebanon",[4,3.5,null,4,4,4.5,3,4],true],
 MX:["Mexico",[3.5,4,3,4,4,4.5,4,4]], MA:["Morocco",[4,3.5,null,4.5,4.5,4.5,3.5,4],true], NL:["Netherlands",[1,1,3.5,1,2,1,1.5,1.5]],
 NG:["Nigeria",[4,3.5,null,5,5,5,3.5,5]], PL:["Poland",[2.5,2,null,3.5,3.5,2.5,2.5,2]], PT:["Portugal",[3.5,3,null,3.5,4,3.5,3.5,3.5],true],
 RU:["Russia",[4,1,1.5,4.5,4.5,4,1.5,3.5]], SA:["Saudi Arabia",[4.5,4.5,null,4.5,4.5,5,4.5,5]], SN:["Senegal",[4,4,null,4,4,4.5,4,4.5],true],
 SG:["Singapore",[4,3.5,null,4,4,3.5,4,2]], ZA:["South Africa",[2.5,3,null,3,3,3,3,3],true], KR:["South Korea",[5,4.5,null,5,4.5,4,4.5,2]],
 ES:["Spain",[3.5,2,1.5,3,4,3.5,2,3.5]], SE:["Sweden",[2,3,2.5,1,1,1.5,3.5,1.5]], CH:["Switzerland",[2,2,2,2,2,2,2.5,1],true],
 TN:["Tunisia",[4,3.5,null,4,4,4.5,3,4],true], TR:["Turkey",[4,3.5,null,4.5,4.5,4.5,3,4]], AE:["United Arab Emirates",[4.5,4,null,4.5,4.5,4.5,4,4],true],
 GB:["United Kingdom",[2.5,3.5,4,2.5,3,2,3,2]], US:["United States",[1,3,5,2,3.5,1,3,2]]
};

/* Self-assessment: two items per dimension. [dimension index, statement at the lo end, statement at the hi end, flipped on screen] */
const ITEMS = [
 [0,"I say exactly what I mean, even if it sounds obvious.","I expect people to understand what I leave unsaid.",0],
 [5,"I can work well with someone I know nothing about personally.","I need to know someone before I really rely on them.",1],
 [6,"A heated debate can bring people closer.","A heated debate usually damages the relationship.",0],
 [3,"I contact whoever has the answer, whatever their level.","I go through the person's manager first.",1],
 [1,"If work is poor, I say so clearly.","If work is poor, I start with what is good and hint at the rest.",0],
 [7,"I finish one topic before I open the next.","I follow the conversation wherever it needs to go.",0],
 [4,"A slow decision that everyone supports is better.","A quick decision by the person responsible is better.",1],
 [2,"I explain my reasoning, then give my conclusion.","I give my conclusion, then explain if asked.",0],
 [6,"In a meeting, I say that I disagree in front of everyone.","I raise my disagreement later, in private.",1],
 [0,"After a meeting, I send a written summary of what was agreed.","If we have talked, writing it down can suggest a lack of trust.",0],
 [7,"Arriving ten minutes late calls for an apology.","Ten minutes is not really late.",1],
 [5,"Meals and small talk are pleasant but not necessary for work.","Meals and small talk are where the real work begins.",0],
 [1,"I would rather hear hard feedback straight, even with others present.","Hard feedback should only be given in private, and gently.",0],
 [3,"A good leader is one member of the team among others.","A good leader keeps some distance and gives clear direction.",0],
 [2,"I distrust a solution if I do not know the principle behind it.","I trust a solution if I have seen it work.",1],
 [4,"Once a decision is made, it should not be reopened.","A decision is a starting point that can change as we learn.",0]
];

/* Published Hofstede scores: {code:[PDI,IDV,MAS,UAI,LTO,IVR]}. Source: geerthofstede.com, version 2015-12-08. null = not published. */
const HOFSTEDE = {"DZ":[null,null,null,null,26,32],"AR":[49,46,56,86,20,62],"AU":[38,90,61,51,21,71],"BR":[69,38,49,76,44,59],"CA":[39,80,52,48,36,68],"CN":[80,20,66,30,87,24],"DK":[18,74,16,23,35,70],"EG":[80,38,53,68,7,4],"FR":[68,71,43,86,63,48],"DE":[35,67,66,65,83,40],"IN":[77,48,56,40,51,26],"ID":[78,14,46,48,62,38],"IL":[13,54,47,81,38,null],"IT":[50,76,70,75,61,30],"JP":[54,46,95,92,88,42],"KE":[64,27,41,52,null,null],"LB":[80,38,53,68,null,null],"MX":[81,30,69,82,24,97],"MA":[70,46,53,68,14,25],"NL":[38,80,14,53,67,68],"NG":[77,20,46,54,13,84],"PL":[68,60,64,93,38,29],"PT":[63,27,31,104,28,33],"RU":[93,39,36,95,81,20],"SA":[80,38,53,68,36,52],"SG":[74,20,48,8,72,46],"ZA":[null,null,null,null,34,63],"KR":[60,18,39,85,100,29],"ES":[57,51,42,86,48,44],"SE":[31,71,5,29,53,78],"CH":[34,68,70,58,74,66],"TR":[66,37,45,85,46,49],"AE":[80,38,53,68,null,null],"GB":[35,89,66,35,51,69],"US":[40,91,62,46,26,68]};
/* Scores published only for a region: {code:[region, indexes of the scores it supplies]} */
const HOF_REGION = {"EG":["Arab countries",[0,1,2,3]],"KE":["Africa East",[0,1,2,3]],"LB":["Arab countries",[0,1,2,3]],"NG":["Africa West",[0,1,2,3]],"SA":["Arab countries",[0,1,2,3]],"AE":["Arab countries",[0,1,2,3]]};
const HOF_NAMES = ["Power distance","Individualism","Motivation towards achievement","Uncertainty avoidance","Long-term orientation","Indulgence"];
