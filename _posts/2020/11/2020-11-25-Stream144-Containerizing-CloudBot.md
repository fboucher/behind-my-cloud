---
layout: post
title: Stream 144 Containerizing CloudBot
date: 2020-11-25
categories: cloudbot
---


# 2020-11-25 - Stream 144 Containerizing CeeBee... our chatbot and Learning how to do that!

## Summary

In this live stream session, Frank is containerizing the chatbot used during the livestream on Twitch. It's a Node.js application and the code is in GitHub. We need to have a way to pass a configuration file when we create an instance and a way to get back the stream notes.

📺 - Twitch archive - stream no.144

## Replay


- [Twitch](https://www.twitch.tv/fboucheros)
⚡ Summary video:
{% include youtube.html id="Dn2jYJ2vZ6E" %}
<br/><!--more-->


## Timestamps

    00:00:00 Intro
    00:00:10 Bonjour, Hi!


## Project

All the code for this project is available on GitHub: CloudBot - [https://github.com/FBoucher/CloudBot](https://github.com/FBoucher/CloudBot)

## TodDos

- [X] find a good tutorial
- [X] create chatbot container
- [ ] **map folder**

## TimeLogs

00:00:12 creating todo
00:10:10 Searching for a tutorial
00:19:40 Start building the DockFile
01:19:33 debugging container
01:44:40 the bot is running!

## New Followers

- [@nansynano](https://www.twitch.tv/nansynano)
- [@sajadshafi](https://www.twitch.tv/sajadshafi)
- [@chyzxc](https://www.twitch.tv/chyzxc)
- [@tsouhaieb](https://www.twitch.tv/tsouhaieb)
- [@ljbedatboi](https://www.twitch.tv/ljbedatboi)
- [@elchefuser](https://www.twitch.tv/elchefuser)
- [@pjtnt11](https://www.twitch.tv/pjtnt11)

## Raids

- [@TimBeaudet](https://www.twitch.tv/TimBeaudet) has raided you with a party of 25

## Game Results

[@hyfss7vxwj](https://www.twitch.tv/hyfss7vxwj): 0
[@phrakberg](https://www.twitch.tv/phrakberg): 0
[@groversaurus](https://www.twitch.tv/groversaurus): 0
[@frankisprogramming](https://www.twitch.tv/frankisprogramming): 0
[@coppersbeard](https://www.twitch.tv/coppersbeard): 0
[@theunoriginaljerk](https://www.twitch.tv/theunoriginaljerk): 0
[@lurkydev](https://www.twitch.tv/lurkydev): 0
[@tbdgamer](https://www.twitch.tv/tbdgamer): 0
[@caanonfodda](https://www.twitch.tv/caanonfodda): 0
[@kymphillpotts](https://www.twitch.tv/kymphillpotts): 0
[@wally_kc](https://www.twitch.tv/wally_kc): 0
[@adrwer7](https://www.twitch.tv/adrwer7): 0
[@jobinpa](https://www.twitch.tv/jobinpa): 1.08
[@codewithsean](https://www.twitch.tv/codewithsean): 1.42
[@codebymistakes](https://www.twitch.tv/codebymistakes): 21.57
[@jeffs_hat_stand](https://www.twitch.tv/jeffs_hat_stand): 41.59
[@undefined_process](https://www.twitch.tv/undefined_process): 67.87
[@surlydev](https://www.twitch.tv/surlydev): 71.90
[@therealsurlybot](https://www.twitch.tv/therealsurlybot): 74.00
[@fboucheros](https://www.twitch.tv/fboucheros): 76.89
[@fredda_the_cat](https://www.twitch.tv/fredda_the_cat): 78.31
[@theclipographer](https://www.twitch.tv/theclipographer): 85.69

## Notes/ References / Snippets

- Tutorial: https://nodejs.org/en/docs/guides/nodejs-docker-webapp/
- Tutorial: https://code.visualstudio.com/docs/containers/quickstart-node
- docker run -p 3001:3000 -d fboucher/devcloudbot
