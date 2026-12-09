class Project {
  #tags;

  constructor(technologyText) {
    this.#tags = technologyText.split("·")
      .map(tag => tag.trim())
      .filter(tag => tag && tag !== "백엔드");
  }

  get tags() {
    return [...this.#tags];
  }

  matches(tag) {
    return tag === "" || this.#tags.includes(tag);
  }
}

class ProjectList {
  #projects;
  #selectedTag = "";

  constructor(projects) {
    this.#projects = [...projects];
  }

  get tags() {
    return [...new Set(this.#projects.flatMap(project => project.tags))];
  }

  selectTag(tag) {
    if (tag !== "" && !this.tags.includes(tag)) {
      return false;
    }
    this.#selectedTag = tag;
    return true;
  }

  visibleProjects() {
    return this.#projects.filter(project => project.matches(this.#selectedTag));
  }
}

class ProjectView {
  constructor(grid) {
    this.cards = new Map();
    for (const card of grid.querySelectorAll(":scope > article")) {
      const paragraphs = card.querySelectorAll(":scope > p");
      const project = new Project(paragraphs[1]?.textContent ?? "");
      this.cards.set(project, card);
    }
    this.projects = new ProjectList(this.cards.keys());

    const label = document.createElement("label");
    label.textContent = "기술별 보기 ";
    const select = document.createElement("select");
    select.style.font = "inherit";
    label.append(select);

    select.add(new Option("전체", ""));
    for (const tag of this.projects.tags) {
      select.add(new Option(tag, tag));
    }
    select.addEventListener("change", () => {
      if (this.projects.selectTag(select.value)) {
        this.render();
      }
    });

    this.status = document.createElement("p");
    this.status.setAttribute("role", "status");
    grid.before(label, this.status);
    this.render();
  }

  render() {
    const visible = new Set(this.projects.visibleProjects());
    for (const [project, card] of this.cards) {
      card.hidden = !visible.has(project);
    }
    this.status.textContent = visible.size
      ? "프로젝트 " + visible.size + "개"
      : "표시할 프로젝트가 없습니다.";
  }
}

const projectGrid = document.querySelector("#projects .grid");
if (projectGrid) {
  new ProjectView(projectGrid);
}
