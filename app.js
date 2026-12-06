const colorThemes = {
    rose:   { bg: 'from-rose-50',   text: 'text-rose-500' },
    orange: { bg: 'from-orange-50', text: 'text-orange-500' },
    red:    { bg: 'from-red-50',    text: 'text-red-500' },
    purple: { bg: 'from-purple-50', text: 'text-purple-500' },
};

const sections = [
    {
        category: 'Adrien',
        links: [
            {
                title: 'CV',
                subtitle: 'CV numérique',
                url: 'https://adrien.renggli.dev',
                icon: 'fa-regular fa-file',
                color: 'rose',
            },
            {
                title: 'Github',
                subtitle: 'Bac à sable numérique',
                url: 'https://github.com/AdrienRenggli',
                icon: 'fa-brands fa-github',
                color: 'rose',
            },
        ],
    },
    {
        category: 'Natacha',
        links: [
            {
                title: 'focus4pattes',
                subtitle: "Photographie d'animaux de compagnie",
                url: 'https://focus4pattes.ch',
                icon: 'fa-solid fa-paw',
                color: 'rose',
            },
            {
                title: 'Portfolio',
                subtitle: "Portfolio de photographe",
                url: 'https://natacha.renggli.dev',
                icon: 'fa-solid fa-camera',
                color: 'rose',
            },
        ],
    },
    {
        category: 'Documents partagés',
        links: [
            {
                title: 'Recettes familiales',
                subtitle: 'Nos assiettes préférées & nos secrets culinaires',
                url: 'https://adrien.renggli.dev/Cook-Book',
                icon: 'fa-solid fa-utensils',
                color: 'orange',
            },
        ],
    },
    {
        category: 'Contact',
        links: [
            {
                title: 'Boîte aux lettres',
                subtitle: 'Laissez-nous un message ou une photo',
                url: '/mailbox',
                icon: 'fa-regular fa-envelope',
                color: 'purple',
            },
        ],

    },
    {
        category: 'Accès rapide',
        links: [    
            {
                title: 'Tableau de bord',
                subtitle: 'Uniquement sur le réseau local',
                url: 'https://homepage.renggli.dev',
                icon: 'fa-solid fa-network-wired',
                color: 'red',
            },
        ],
    },
];

function createLinkCard({ title, subtitle, url, icon, color = 'rose' }) {
    const theme = colorThemes[color] || colorThemes.rose;

    return `
        <a href="${url}" class="group relative flex items-center p-4 bg-white/70 backdrop-blur-md border border-white/50 rounded-2xl shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden">
            <div class="absolute inset-0 bg-gradient-to-r ${theme.bg} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div class="relative flex items-center justify-center w-12 h-12 bg-white rounded-xl shadow-sm ${theme.text} mr-4 group-hover:scale-110 transition-transform duration-300">
                <i class="${icon} text-xl"></i>
            </div>
            <div class="relative flex flex-col flex-1">
                <span class="font-semibold text-slate-800 text-lg leading-tight">${title}</span>
                <span class="text-sm text-slate-500 font-medium mt-0.5">${subtitle}</span>
            </div>
            <i class="fa-solid fa-chevron-right relative text-slate-400 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300"></i>
        </a>
    `;
}

document.getElementById('links-container').innerHTML = sections
    .map(({ category, links }) => `
        <h2 class="text-xs font-bold text-slate-500 uppercase tracking-widest mt-4 first:mt-2 mb-1 px-2 w-full text-left">
            ${category}
        </h2>
        ${links.map(createLinkCard).join('')}
    `)
    .join('');
