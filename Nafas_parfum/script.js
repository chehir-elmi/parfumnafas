document.addEventListener('DOMContentLoaded', () => {
    // Éléments du DOM qui existent sur la page des produits (produits.html)
    const filterButtons = document.querySelectorAll('.filter-btn');
    const addToCartButtons = document.querySelectorAll('.add-to-cart');

    // Éléments du DOM qui existent sur la page des commandes (commandes.html)
    const cartList = document.getElementById('cart-list');
    const subTotalSpan = document.getElementById('sub-total');
    const discountSpan = document.getElementById('discount');
    const finalTotalSpan = document.getElementById('final-total');
    const orderForm = document.getElementById('order-form');

    // --- Fonctions de Gestion du Stockage (Local Storage) ---

    /**
     * Charge les articles du panier depuis le localStorage.
     * @returns {Array} Le tableau des articles du panier.
     */
    function loadCartFromStorage() {
        const storedCart = localStorage.getItem('nafasCart');
        return storedCart ? JSON.parse(storedCart) : [];
    }

    /**
     * Sauvegarde le tableau des articles du panier dans le localStorage.
     * @param {Array} items Le tableau à sauvegarder.
     */
    function saveCartToStorage(items) {
        localStorage.setItem('nafasCart', JSON.stringify(items));
    }

    // Le panier actuel sera chargé depuis le stockage ou sera vide
    let cartItems = loadCartFromStorage();


    // --- 1. Logique du Panier (Fonction Utilisée sur TOUTES les pages) ---
    
    /**
     * Calcule le total, la réduction 2+1, et met à jour l'affichage
     * (uniquement si les éléments du DOM existent, c'est-à-dire sur commandes.html).
     */
    function updateCartDisplay(items) {
        // Cette fonction ne doit s'exécuter que sur la page de commandes (où les éléments existent)
        if (!cartList || !subTotalSpan) {
            return; 
        }

        cartList.innerHTML = '';
        if (items.length === 0) {
            cartList.innerHTML = '<li style="color:var(--color-secondary); font-weight:700;">Panier vide. Ajoutez des produits pour commander !</li>';
            subTotalSpan.textContent = '0.00';
            discountSpan.textContent = '0.00';
            finalTotalSpan.textContent = '0.00';
            return;
        }

        // 1. Calcul du Sous-Total et Affichage des produits
        let subTotal = 0;
        items.forEach((item, index) => {
            subTotal += item.price;
            const listItem = document.createElement('li');
            
            // Bouton de suppression ajouté pour améliorer l'expérience utilisateur
            listItem.innerHTML = `
                ${item.name} (${item.volume}) - 
                <span style="font-weight:700;">${item.price.toFixed(2)} DT</span>
                <button type="button" class="remove-item" data-index="${index}" style="
                    background: none; border: none; color: #ff5555; margin-left: 10px; cursor: pointer;">
                    <i class="fas fa-times-circle"></i>
                </button>
            `;
            cartList.appendChild(listItem);
        });

        // 2. Logique de l'Offre "Achète 2, le 3ème est gratuit"
        // (Laissé ici même si la promo a changé, au cas où vous la réactiveriez)
        let discount = 0;
        // Copie des prix et trie par ordre décroissant (du plus cher au moins cher)
        const sortedPrices = items.map(item => item.price).sort((a, b) => b - a);

        // Appliquer la réduction sur le 3ème, 6ème, 9ème... (qui sont les moins chers dans leur trio)
        for (let i = 2; i < sortedPrices.length; i += 3) {
            discount += sortedPrices[i];
        }

        const finalTotal = subTotal - discount;

        // 3. Mise à jour de l'affichage
        subTotalSpan.textContent = subTotal.toFixed(2);
        discountSpan.textContent = discount.toFixed(2);
        finalTotalSpan.textContent = finalTotal.toFixed(2);
        
        // 4. Ajouter les écouteurs pour les boutons de suppression
        document.querySelectorAll('.remove-item').forEach(button => {
            button.addEventListener('click', function() {
                const indexToRemove = parseInt(this.getAttribute('data-index'));
                removeCartItem(indexToRemove);
            });
        });
    }

    /**
     * Supprime un article du panier par son index.
     * @param {number} index L'index de l'article à supprimer.
     */
    function removeCartItem(index) {
        // Recharger les éléments, supprimer l'élément à l'index donné
        let currentItems = loadCartFromStorage();
        currentItems.splice(index, 1);
        
        // Sauvegarder et mettre à jour l'affichage
        saveCartToStorage(currentItems);
        updateCartDisplay(currentItems);
        
        alert("Article supprimé du panier.");
    }
    
    
    // --- 2. GESTION DES ÉVÉNEMENTS SUR LA PAGE PRODUITS (produits.html) ---

    if (addToCartButtons.length > 0) { // Si les boutons existent, on est sur la page produits
        
        addToCartButtons.forEach(button => {
            button.addEventListener('click', () => {
                const name = button.getAttribute('data-name');
                
                // Récupérer les 3 nouveaux prix (vous devez les ajouter dans l'HTML)
                const price100 = parseFloat(button.getAttribute('data-price-100')) || 45; // 45 DT par défaut si manquant
                const price50 = parseFloat(button.getAttribute('data-price-50')) || 25;   // 25 DT par défaut si manquant
                const price30 = parseFloat(button.getAttribute('data-price-30')) || 17;   // 17 DT par défaut si manquant
                
                // DEMANDER LA TAILLE à l'utilisateur (avec 3 options et les NOUVEAUX PRIX)
                let sizeChoice = prompt(`Choisir la taille pour ${name}:\n1. 100ml (${price100} DT)\n2. 50ml (${price50} DT)\n3. 30ml (${price30} DT)`, '1');
                
                let price, volume;
                
                if (sizeChoice === '1') {
                    price = price100;
                    volume = '100ml';
                } else if (sizeChoice === '2') {
                    price = price50;
                    volume = '50ml';
                } else if (sizeChoice === '3') {
                    price = price30;
                    volume = '30ml';
                } else {
                    alert("Choix invalide. Opération annulée.");
                    return;
                }
                
                const newItem = {
                    name: name,
                    volume: volume,
                    price: price
                };
                
                // 1. Charger, ajouter l'article, puis sauvegarder
                let currentItems = loadCartFromStorage();
                currentItems.push(newItem);
                saveCartToStorage(currentItems);
                
                alert(`${name} (${volume}) ajouté au panier !`);
            });
        });

        // --- Filtre de Produits (Comme dans votre code original) ---
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');

                const filter = button.getAttribute('data-filter');
                
                document.querySelectorAll('.product-card').forEach(card => {
                    const category = card.getAttribute('data-category');
                    
                    if (filter === 'all' || category === filter) {
                        card.style.display = 'block';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });
    }

    // --- 3. GESTION DES ÉVÉNEMENTS SUR LA PAGE COMMANDES (commandes.html) ---
    
    if (orderForm) { // Si le formulaire existe, on est sur la page commandes
        
        // Afficher le panier au chargement de la page de commandes
        updateCartDisplay(cartItems);

        // Gestion de l'envoi du Formulaire (Simulation)
        orderForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Recharger le panier pour s'assurer que le total est à jour
            let finalCart = loadCartFromStorage();
            
            if (finalCart.length === 0) {
                alert("Votre panier est vide. Veuillez ajouter des produits pour commander.");
                return;
            }

            const nom = document.getElementById('nom').value;
            const telephone = document.getElementById('telephone').value;
            const finalTotal = finalTotalSpan.textContent;
            
            // Détails de la commande pour l'alerte
            const orderDetails = finalCart.map(item => `${item.name} (${item.volume}) à ${item.price.toFixed(2)} DT`).join('\n');

            alert(`✅ COMMANDE CONFIRMÉE !\n\n
            Client: ${nom}\nTél: ${telephone}\n
            Détails de la commande:\n${orderDetails}\n
            Réduction (2+1): -${discountSpan.textContent} DT\n
            TOTAL FINAL: ${finalTotal} DT\n\n
            Nous allons vous contacter pour la livraison sur Mahdia / Charben. Merci !`);

            // Réinitialiser le panier et le formulaire après la commande
            saveCartToStorage([]); // Vider le localStorage
            updateCartDisplay([]); // Mettre à jour l'affichage
            orderForm.reset();
        });
    }


    // --- 4. Navigation Smooth Scroll (Optionnel) ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

});