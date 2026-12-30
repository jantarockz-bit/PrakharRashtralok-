export function renderNewsSkeleton(type = 'category') {
  let html = '';
  
  const renderLargeShimmer = () => `
    <article class="bg-white mb-3 overflow-hidden" style="border-radius: var(--card-radius, 16px);">
      <div class="h-56 bg-gray-200 animate-pulse w-full"></div>
      <div class="px-4 py-3 space-y-2">
        <div class="h-5 bg-gray-200 rounded animate-pulse w-full"></div>
        <div class="h-5 bg-gray-200 rounded animate-pulse w-[80%]"></div>
        <div class="flex justify-between items-center mt-2">
          <div class="h-3 bg-gray-200 rounded animate-pulse w-[40%]"></div>
          <div class="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
        </div>
      </div>
    </article>
  `;

  const renderSmallShimmer = () => `
    <article class="bg-white p-3 mb-2 flex gap-3 news-card">
      <div class="flex-1 min-w-0 flex flex-col space-y-2 justify-center">
        <div class="h-4 bg-gray-200 rounded animate-pulse w-full"></div>
        <div class="h-4 bg-gray-200 rounded animate-pulse w-[85%]"></div>
        <div class="h-3 bg-gray-200 rounded animate-pulse w-[40%] mt-1"></div>
      </div>
      <div class="w-24 h-24 bg-gray-200 flex-shrink-0 animate-pulse" style="border-radius: calc(var(--card-radius, 16px) - 4px);"></div>
    </article>
  `;

  const renderHeaderShimmer = () => `
    <div class="mb-4 pl-2 border-l-4 border-gray-200 flex items-center">
      <div class="h-6 bg-gray-200 rounded animate-pulse w-32"></div>
    </div>
  `;

  if (type === 'home') {
    // Top News Shimmer
    html += `<div class="mb-6 px-3">`;
    html += renderHeaderShimmer();
    html += renderLargeShimmer();
    for (let i = 0; i < 5; i++) html += renderSmallShimmer();
    html += `</div>`;

    // Category 1 Shimmer
    html += `<div class="category-block mb-6 px-3">`;
    html += renderHeaderShimmer();
    html += renderLargeShimmer();
    for (let i = 0; i < 4; i++) html += renderSmallShimmer();
    html += `</div>`;
    
    // Category 2 Shimmer
    html += `<div class="category-block mb-6 px-3">`;
    html += renderHeaderShimmer();
    html += renderLargeShimmer();
    for (let i = 0; i < 4; i++) html += renderSmallShimmer();
    html += `</div>`;
  } else {
    // Just list
    html += `<div class="px-3 py-2">`;
    html += renderLargeShimmer();
    for (let i = 0; i < 5; i++) html += renderSmallShimmer();
    html += `</div>`;
  }

  return html;
}
