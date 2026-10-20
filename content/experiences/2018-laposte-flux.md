---
title: Lead Développeur Backend
org: La Poste - Plateforme de gestion des flux réseau
period: nov. 2018 - avr. 2021
date: 2018-11
location: Econocom - Nantes
tags: Python, Flask, Angular, Docker, API REST, Agile, CI/CD, Sys Admin Linux, Secure SDLC, OWASP Top 10, MySQL
summary: Responsable du backend et lead d'une équipe de 4 développeurs ; migration complète d'une application PHP vers une stack Python/Angular.
cv: true
short_description: La migration de cette plateforme de flux réseau en Python avait deux objectifs majeurs : diminuer le temps de génération d'un script de traitement d'un fichier de configuration réseau et augmenter la qualité du code pour stabiliser les livraisons. J'ai concentré mes premiers efforts sur l'algorithme de génération optimisé afin de fournir au métier un outil fonctionnel rapidement. Puis j'ai travaillé à l'architecture logicielle du reste de la solution pour répondre à leur second besoin plus global à l'outil.
cv_points:
  - Responsable du backend, du déploiement et lead d'équipe (4 développeurs)
  - Migration complète d'une application PHP existante vers une stack Python/Angular
  - Méthodologie agile, mentorat technique, revue de code et accompagnement de l'équipe de développement
  - ! Optimisation d'un traitement de fichiers, réduction du temps d'exécution de 25 minutes à moins d'1 seconde
cv_show_description: false
---

Responsable du backend et du déploiement d'une plateforme de gestion des flux réseau pour La Poste, avec le lead d'une **équipe de 4 développeurs** : méthodologie agile, mentorat technique, revues de code et accompagnement au quotidien.

L'équipe rencontrait une problématique majeure de performance sur l'application, notamment la génération d'un fichier volumineux de configuration réseau, utilisé plusieurs fois par jour. 
Une autre cible d'amélioration était la maintenabilité du projet, dont l'interdépendance des éléments du code rendait la moindre évolution complexe et génératrice d'incidents ou de régressions.

Pour répondre à ces problématiques, avec mon équipe nous avons travaillé à la migration complète de l'application PHP existante vers une stack Python/Angular. 
Nous avons commencé par mettre en place les briques nécessaires à la génération du fichier, puis j'ai travaillé à son algorithme, dont j'ai pu réduire le temps d'exécution de **25 minutes à moins d'une seconde**. 
Ensuite, avant de poursuivre le développement du projet, j'ai mis en place une architecture backend en **monolithe modulaire avec versioning des contrats inter-modules**, permettant la coexistence de plusieurs versions d'un même module pour découpler l'évolution des consommateurs.

Le projet a profité d'une première livraison en production tôt dans son cycle de vie, afin de **mettre à disposition du métier le plus rapidement possible** la génération de fichier optimisée. Puis nous avons continué la migration au fur et à mesure, **sans interruption de service**.