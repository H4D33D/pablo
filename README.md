<p align="center">
  <img src="icons/logo.png" alt="Pablo Logo" width="300" height="300">
</p>

<h1 align="center">Pablo</h1>

<p align="center">
  <b>Turn any screen into an art exhibit.</b><br><br>
  <img height="25" src="https://img.shields.io/badge/macOS-gray?style=flat&logo=apple&logoColor=white" alt="macOS">
  <img height="25" src="https://img.shields.io/badge/Windows-0078D4?style=flat&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0id2hpdGUiPjxyZWN0IHg9IjIiIHk9IjIiIHdpZHRoPSI5LjUiIGhlaWdodD0iOS41Ii8%2BPHJlY3QgeD0iMTIuNSIgeT0iMiIgd2lkdGg9IjkuNSIgaGVpZ2h0PSI5LjUiLz48cmVjdCB4PSIyIiB5PSIxMi41IiB3aWR0aD0iOS41IiBoZWlnaHQ9IjkuNSIvPjxyZWN0IHg9IjEyLjUiIHk9IjEyLjUiIHdpZHRoPSI5LjUiIGhlaWdodD0iOS41Ii8%2BPC9zdmc%2B" alt="Windows">
  <img height="25" src="https://img.shields.io/badge/Linux-FCC624?style=flat&logo=linux&logoColor=black" alt="Linux">
    <img height="25" src="https://img.shields.io/badge/Raspberry%20Pi-A22846?style=flat&logo=raspberrypi&logoColor=white" alt="Raspberry Pi">
</p>

---

Pablo turns your TV, monitor, or any screen into an art exhibit. Put your favorite paintings in a folder, and Pablo reads that folder and displays them. It's very basic, but it's clean.

Pablo is still being made. Downloads are coming with the first release.

<!-- Screenshot: the gallery -->

## Who It's For

- People with a Raspberry Pi or an old PC who want to use it to display art.
- People like me who use a TV as a second monitor or for co-op PC gaming, and want paintings on it all day.

## Your Pablo Folder

Make a folder just for Pablo and pick where it goes. Your paintings live in it, along with one text file, `pablo.txt`, that holds their settings:

```
timer: 60

guernica.jpg
  title: Guernica
  artist: Pablo Picasso
  year: 1937
  origin: Spanish
  display: fill
  timer: 120
```

Want the same exhibit on another device? Copy the folder over and open it in Pablo. The settings come with it.

Pablo reads JPG, PNG, WebP and AVIF images.

## Each Painting Gets Its Own Settings

Right-click a painting to change:

- **Title, Artist, Year, Origin and About:** tags for the painting, saved in `pablo.txt`. If there's no title, Pablo shows the file name.
- **File name:** rename the actual file.
- **Directory:** where the painting is. If you renamed or moved it, point Pablo to it here and it keeps its settings.
- **Display:** Fit shows the whole painting, Fill zooms in to fill the screen, and Stretch stretches it to the screen.
- **Timer:** how long it stays up. Leave it empty to use the main timer.

<!-- Screenshot: the right-click settings -->

## The Exhibit

Click a painting to start from it, or press **Start Exhibit** to start from the first one. The exhibit opens on whatever screen Pablo is on.

| Key | What it does |
| --- | --- |
| Left and right arrows | Change the painting |
| Esc | Close the exhibit |

Move the mouse to see the title, artist, year and origin, along with a pause button and a red X to close it.

<!-- Screenshot: a painting in the exhibit -->

## Platforms

Pablo is being made for Windows, Mac and Linux, including Raspberry Pi.

## License

Pablo is free to use. The code is public so you can read it, but you can't copy it or use it in your own project. See [LICENSE](LICENSE).