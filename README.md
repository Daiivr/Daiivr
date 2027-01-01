<p>
  <picture>
    <source media="(prefers-reduced-motion: reduce) and (max-width: 600px)" srcset="./assets/still/header-small.svg" />
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/still/header.svg" />
    <source media="(max-width: 600px)" srcset="./assets/header-small.svg" />
    <img width="100%" src="./assets/header.svg" alt="Dai · Software developer. I build tools for gaming communities." />
  </picture>
</p>

<p align="center">
  <a href="https://daivr.dev"><picture><source media="(max-width: 600px)" srcset="./assets/web-small.svg" /><img width="32%" src="./assets/web.svg" alt="daivr.dev" /></picture></a>
  <a href="https://discord.com/users/271701484922601472"><picture><source media="(max-width: 600px)" srcset="./assets/discord-small.svg" /><img width="32%" src="./assets/discord.svg" alt="Discord" /></picture></a>
  <a href="#projects"><picture><source media="(max-width: 600px)" srcset="./assets/projects-small.svg" /><img width="32%" src="./assets/projects.svg" alt="Projects" /></picture></a>
</p>

I build **Windows apps and Discord bots** in C# and .NET. Most of my ideas start with a task someone in a gaming community keeps doing by hand.

I like working on both sides of a command. If a player uses it in the wrong channel, a private reply can point them to the right one. For the admin, a searchable log with the command, channel and time makes the same problem easier to diagnose.

<details>
  <summary>How the silver knot in the banner works</summary>

  <p>
    <picture>
      <source media="(max-width: 600px)" srcset="./assets/geometry-small.svg" />
      <img width="100%" src="./assets/geometry.svg" alt="Three stages of the banner artwork. A trefoil curve, circular cross sections along the curve and a shaded metal surface." />
    </picture>
  </p>

The banner starts with a **trefoil knot**, a single continuous curve in 3D. The [JavaScript renderer](./assets.cjs) places a ring perpendicular to the curve at each step, then joins neighboring rings with triangles.

The tube narrows slightly 148 times around the loop. Those grooves catch the light and give the knot its ribbed finish. The renderer draws the shape once, and the SVG handles the motion.

</details>

<a name="projects"></a>
### <img src="./assets/heading-projects.svg" width="24" height="24" alt="" /> Projects

<p>
  <a href="https://github.com/Daiivr/TradeDex">
    <picture>
      <source media="(prefers-reduced-motion: reduce) and (max-width: 600px)" srcset="./assets/still/tradedex-small.svg" />
      <source media="(prefers-reduced-motion: reduce)" srcset="./assets/still/tradedex.svg" />
      <source media="(max-width: 600px)" srcset="./assets/tradedex-small.svg" />
      <img width="100%" src="./assets/tradedex.svg" alt="TradeDex · A Windows app for managing Pokémon trades on Nintendo Switch through Discord. Built with C#, .NET and WinForms." />
    </picture>
  </a>
</p>

### <img src="./assets/heading-stack.svg" width="24" height="24" alt="" /> Development stack

<p>
  <picture>
    <source media="(prefers-reduced-motion: reduce) and (max-width: 600px)" srcset="./assets/still/stack-small.svg" />
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/still/stack.svg" />
    <source media="(max-width: 600px)" srcset="./assets/stack-small.svg" />
    <img width="100%" src="./assets/stack.svg" alt="Desktop apps with C#, .NET and WinForms. Discord bots with C# and Node.js. Interactive maps and dashboards with TypeScript, React and MapLibre." />
  </picture>
</p>

On the web, I’m especially interested in **live maps**. When several players share a small area, choosing which labels to show can matter as much as getting the positions right.

### <img src="./assets/heading-cpp.svg" width="24" height="24" alt="" /> Learning C++

I’m exploring arrays and iteration in [kitty.cpp](./examples/kitty.cpp). A range-based loop prints three ASCII cats, one per line. I can add a fourth by changing the array alone.

<details>
  <summary>View the C++ exercise and terminal output</summary>
  <p>
    <picture>
      <source media="(prefers-reduced-motion: reduce) and (max-width: 600px)" srcset="./assets/still/terminal-small.svg" />
      <source media="(prefers-reduced-motion: reduce)" srcset="./assets/still/terminal.svg" />
      <source media="(max-width: 600px)" srcset="./assets/terminal-small.svg" />
      <img width="100%" src="./assets/terminal.svg" alt="A C++ loop prints three ASCII cat expressions from an array, one per line." />
    </picture>
  </p>

The compiler infers the type of `mood` from the array. Here, each element is a `const char*`, so each pass copies a pointer and leaves the text in place.

</details>

### <img src="./assets/heading-contact.svg" width="24" height="24" alt="" /> Contact

Have a question about building a bot or a tool for your server? [Message me on Discord](https://discord.com/users/271701484922601472) or visit [daivr.dev](https://daivr.dev).

<p align="center">
  <a href="https://discord.com/users/271701484922601472">
    <picture>
      <source media="(prefers-reduced-motion: reduce) and (max-width: 600px)" srcset="https://discord-status-card-six.vercel.app/api/discord-card.svg?motion=off&amp;size=small&amp;v=graphite-tabby" />
      <source media="(prefers-reduced-motion: reduce)" srcset="https://discord-status-card-six.vercel.app/api/discord-card.svg?motion=off&amp;v=graphite-tabby" />
      <source media="(max-width: 600px)" srcset="https://discord-status-card-six.vercel.app/api/discord-card.svg?size=small&amp;v=graphite-tabby" />
      <img src="https://discord-status-card-six.vercel.app/api/discord-card.svg?v=graphite-tabby" alt="Dai on Discord, with current activity and status" />
    </picture>
  </a>
</p>
