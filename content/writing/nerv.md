---
title: "NERV: I just wanted a better new tab"
description: "A friend showed me his bookmark page. A day later mine had a Tree of Life and could tell me whether the lights were syncing to my TV."
category: Engineering
date: "2026-12-18"
tags: [homelab, self-hosting, personal dashboards, Evangelion, browser extensions]
status: published
---

A friend sent me a link to a home screen he'd made with one Claude prompt. I'm keeping the link to myself. It was a list of bookmarks on his own domain. You could edit them right on the page and switch to a compact layout. That was about it.

The thing was *beautiful*. White Frutiger Aero, like GLaDOS and HAL 9000 had been put in charge of the clean, white room in *The Matrix*. What it reminded me of most was the desktop in *.hack//G.U.* where you click to launch *The World*.[^world] Great game. A game about an AI that's gotten a little beyond us feels pretty topical, too.

I wanted one. I spent the better part of the next day in VS Code making a home screen that looked absolutely nothing like his.

## I wanted the screen to breathe

I started where [the old site I saved in “Hello, world!”](/writing/hello-world/) left off. I wanted something that looked like an operating system I could actually use, but I also wanted the thing to be alive. Breathing, organic, a little frightening. Think Cthulhu oozing out around the edges of a terminal, grasping for whatever esoteric knowledge is hidden inside. Somewhere in there I still need to find my bookmarks.

The middle needed a sigil. My first thought was the Flower of Life. My second was the Tree of Life from Kabbalah, and as soon as I pictured that tree on a command screen I knew what I had to do.

*Neon Genesis Evangelion* is one of my favorite anime, and I won't pretend it's easy to parse. NERV sends pilots out in Evas to fight the Angels.[^eva] The Evas scream, bleed, and go berserk. The Angels can look organic and still give me no clue what they're feeling. Somehow it's the machine I feel bad for. The Fruit of Life leaves me with a question I like a lot more than any tidy explanation: what makes us think that because we can build something, we can control the life in it?

Then there are the crosses, Adam and Lilith, the Spear of Longinus. I could go on all day. Go watch it; I won't give anything away. I liked the look of SEELE and NERV enough to borrow their names for my console. “The Watchers” on my screen is my own nod to the *Book of Enoch*.[^watchers]

<figure class="article-photo dashboard-shot">
  <img src="/media/nerv-dashboard-redacted.webp" width="1404" height="768" loading="lazy" decoding="async" alt="My NERV dashboard in its Ritual palette: fine amber traces connect a central Tree of Life to status panels, with a search field and five columns of bookmarks below. Private portions are blocked out.">
  <figcaption>

My home screen, not my friend's. This is the Ritual palette. I've blocked out private readings, viewing activity, and some bookmarks.

  </figcaption>
</figure>

The palette switcher went in early. I wanted to see the same tree in EVA-01's purple and acid green, then flip it to EVA-02's vermilion and amber. I ended up with eight palettes, including a blue one for Godzilla. The bookmarks were the straightforward part: add an entry to the config and it shows up. Then I wanted a clock. A search bar, obviously. Weather? Why not.

## NERV, running on NERV

Most days I was already opening GitHub to see whether CI had passed for my sites. Every so often I'd also check Cloudflare Web Analytics and Google Search Console. I had bookmarks for all of this. Why was I still clicking through five different places just to see if anything needed my attention?

Before I gave the page access to GitHub, I had to decide who else could open it. My answer was nobody out on the internet. I put the dashboard in Docker on my NAS, which is also called NERV. So yes, it's the NERV homepage on NERV. I keep it on my home network. Maybe one day I'll want remote access and look at Tailscale. For now I'm quite happy for this to be a page I can only open at home.

Once I could see my GitHub Actions runs there, I started adding the other questions I kept asking:

- **Is my internet up?** UniFi shows me how the network is doing. Pi-hole shows what it's blocking and how much. The torrent client tells me whether anything is downloading or stuck.
- **What's the NAS doing?** CPU, RAM, and free space were the first things I wanted. Later I added the running Docker containers so I wouldn't have to open the NAS interface for that either.
- **What's on the TV?** Plex tells me who's watching what on the server. The NVIDIA Shield tells me which app is open and what's playing on the device. I can also see which lights are on, where they are, and whether they're syncing to the TV.
- **Is the inference PC available?** That's the machine [Hermes](/writing/hermes/) talks to. It's nice to know whether it's there before asking it a question.

My favorite change was putting the site health check and visitor count *on the bookmark*. A passing build is good news, but it doesn't tell me whether the site answers right now. I can see that next to the very link I'd click to go find out. And since apparently nothing is outside the scope of my bookmark page, I added a completion indicator for my Yu-Gi-Oh! collection, too.

## The new-tab test

The part that took more fiddling than I expected was opening a tab and immediately typing into it. If I start typing or paste a search while the panels are loading, I want the whole thing. There's a browser test for the typing part now: hold back the main JavaScript, type the first few letters of a bookmark, let the scripts load, then type the rest. The search box has to have the whole name. I like the breathing sigil. I don't like it enough to type something twice.

Setting NERV as my homepage was easy. Getting it to open on *every new tab* was a separate job. I ended up making a little browser extension and loading it in each browser I use.[^newtab] All I have to give it is the dashboard address. It saves that in the browser and sends the new tab there.

That left me with one question: if I have five NERV tabs open, do I really want five tabs asking the NAS how it's doing? No. A tab I open in the background waits until I look at it before asking for its first readings. When I switch away, it stops polling. When I come back, it only asks for readings that are due.

And that's it. I open a tab, see if a build failed or a download is stuck, and get on with what I opened the browser to do. It's saved me a decent amount of time, even if the Yu-Gi-Oh! number has never once been urgent. I'd recommend building your own. Start with the five sites *you* keep checking. I'm curious what mine will look like the next time a friend sends me a link.

## Sources and notes

[^world]: Bandai Namco's [*.hack//G.U. Last Recode* overview](https://en.bandainamcoent.eu/hack/hackgu-last-recode) identifies “The World” as the online game Haseo logs into. The resemblance to my friend's page is what I saw in it.

[^eva]: The [*Neon Genesis Evangelion* series synopsis](https://www.netflix.com/title/81033445) gives the premise: Shinji joins NERV as a pilot fighting the Angels. The reading of the machines and the religious imagery here is mine.

[^watchers]: See [Livius, *1 Enoch*](https://www.livius.org/sources/about/1-enoch/), under “The Book of Watchers” (sections 1–36). That's the reference on my dashboard, not a claim about the anime's sources.

[^newtab]: Chrome's [“Override Chrome pages”](https://developer.chrome.com/docs/extensions/develop/ui/override-chrome-pages#manifest) documents the `newtab` override in an extension manifest. An extension was my route, not a requirement for every browser.
