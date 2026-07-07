/*
 * Copyright 2008-present, David Karnok & Contributors
 * The file is part of the Open Imperium Galactica project.
 *
 * The code should be distributed under the LGPL license.
 * See http://www.gnu.org/licenses/lgpl.html for details.
 */
package hu.openig.model;

import hu.openig.utils.XElement;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.TreeMap;

/**
 * Extra economy settings for local planet resources.
 */
public class AdvancedEconomyModel {
    /** Default material cost for non-overridden buildings. */
    public double defaultConstructionMaterialBuildCost = 5d;
    /** The multiplier profiles by identifier. */
    public final Map<String, MultiplierProfile> multiplierProfiles = new LinkedHashMap<>();
    /** The per-building settings. */
    public final Map<String, BuildingEconomy> buildings = new LinkedHashMap<>();
    /**
     * Constructor with fallback values for local tests and older campaign data.
     */
    public AdvancedEconomyModel() {
        loadDefaults();
    }
    /**
     * Load the default advanced economy values.
     */
    public final void loadDefaults() {
        MultiplierProfile profile = new MultiplierProfile();
        profile.id = "power-like";
        profile.beyond = "continue-delta";
        profile.levels.put(0, 1d);
        profile.levels.put(1, 1.5d);
        profile.levels.put(2, 2d);
        profile.levels.put(3, 2.5d);
        profile.levels.put(4, 3d);
        multiplierProfiles.put(profile.id, profile);

        BuildingEconomy colonyHub = new BuildingEconomy();
        colonyHub.id = "ColonyHub";
        colonyHub.constructionMaterial = new ResourceEconomy();
        colonyHub.constructionMaterial.productionPerDay = 10d;
        colonyHub.constructionMaterial.storage = 1000d;
        colonyHub.constructionMaterial.buildCost = 0d;
        colonyHub.constructionMaterial.upgradeCreditCost = 1000;
        colonyHub.constructionMaterial.multiplierProfile = profile;
        colonyHub.surfaceScaleUpgrades = true;
        buildings.put(colonyHub.id, colonyHub);
    }
    /**
     * Parse the economy model from XML.
     * @param root the root element
     */
    public void parse(XElement root) {
        for (XElement xprofile : root.childrenWithName("multiplier-profile")) {
            MultiplierProfile profile = new MultiplierProfile();
            profile.id = xprofile.get("id");
            profile.beyond = xprofile.get("beyond", "last");
            for (XElement xlevel : xprofile.childrenWithName("level")) {
                profile.levels.put(xlevel.getInt("index"), xlevel.getDouble("value"));
            }
            multiplierProfiles.put(profile.id, profile);
        }

        XElement xdefaults = root.childElement("defaults");
        if (xdefaults != null) {
            XElement xcm = xdefaults.childElement("construction-material");
            if (xcm != null) {
                defaultConstructionMaterialBuildCost = xcm.getDouble("build-cost", defaultConstructionMaterialBuildCost);
            }
        }

        for (XElement xbuilding : root.childrenWithName("building")) {
            BuildingEconomy building = new BuildingEconomy();
            building.id = xbuilding.get("id");
            XElement xcm = xbuilding.childElement("construction-material");
            if (xcm != null) {
                building.constructionMaterial = new ResourceEconomy();
                building.constructionMaterial.productionPerDay = xcm.getDouble("production-per-day", 0d);
                building.constructionMaterial.storage = xcm.getDouble("storage", 0d);
                building.constructionMaterial.buildCost = xcm.getDoubleObject("build-cost");
                building.constructionMaterial.upgradeCreditCost = xcm.getIntObject("upgrade-credit-cost");
                building.constructionMaterial.multiplierProfile = multiplierProfiles.get(xcm.get("multiplier-profile", null));
            }
            building.surfaceScaleUpgrades = xbuilding.getBoolean("surface-scale-upgrades", building.surfaceScaleUpgrades);
            buildings.put(building.id, building);
        }
    }
    /**
     * Returns the material build cost for the given building type.
     * @param buildingType the building type
     * @return the material build cost
     */
    public double constructionMaterialBuildCost(BuildingType buildingType) {
        BuildingEconomy building = buildings.get(buildingType.id);
        if (building != null && building.constructionMaterial != null
                && building.constructionMaterial.buildCost != null) {
            return building.constructionMaterial.buildCost;
        }
        return defaultConstructionMaterialBuildCost;
    }
    /**
     * Returns the production rate for a building.
     * @param building the building
     * @return the production rate per day
     */
    public double constructionMaterialProductionPerDay(Building building) {
        ResourceEconomy economy = constructionMaterial(building);
        if (economy != null) {
            return economy.productionPerDay * economy.multiplier(building.upgradeLevel);
        }
        return 0d;
    }
    /**
     * Returns the storage capacity for a building.
     * @param building the building
     * @return the storage capacity
     */
    public double constructionMaterialStorage(Building building) {
        ResourceEconomy economy = constructionMaterial(building);
        if (economy != null) {
            return economy.storage * economy.multiplier(building.upgradeLevel);
        }
        return 0d;
    }
    /**
     * Returns the optional credit upgrade cost override.
     * @param building the building
     * @param newLevel the new level
     * @return the cost or null if the regular game cost should be used
     */
    public Integer upgradeCreditCost(Building building, int newLevel) {
        ResourceEconomy economy = constructionMaterial(building);
        if (economy != null && economy.upgradeCreditCost != null) {
            return economy.upgradeCreditCost * (newLevel - building.upgradeLevel);
        }
        return null;
    }
    /**
     * Returns the construction material settings for a building.
     * @param building the building
     * @return the settings or null
     */
    ResourceEconomy constructionMaterial(Building building) {
        BuildingEconomy buildingEconomy = buildings.get(building.type.id);
        return buildingEconomy != null ? buildingEconomy.constructionMaterial : null;
    }
    /**
     * Add test upgrade slots to building types that need model-driven upgrades.
     * @param buildingModel the building model
     * @param labels the labels
     */
    public void applyBuildingUpgrades(BuildingModel buildingModel, Labels labels) {
        for (BuildingEconomy economy : buildings.values()) {
            if (economy.constructionMaterial != null
                    && economy.constructionMaterial.upgradeCreditCost != null) {
                BuildingType buildingType = buildingModel.buildings.get(economy.id);
                if (buildingType != null && buildingType.upgrades.isEmpty()) {
                    for (int i = 1; i <= 4; i++) {
                        Upgrade upgrade = new Upgrade();
                        upgrade.description = labels.get("buildings.power.upgrade_" + i);
                        buildingType.upgrades.add(upgrade);
                    }
                }
            }
        }
    }
    /**
     * Returns the planet surface scale factor requested by the building level.
     * @param building the building
     * @return the surface scale factor
     */
    public int surfaceScale(Building building) {
        BuildingEconomy economy = buildings.get(building.type.id);
        if (economy != null && economy.surfaceScaleUpgrades) {
            return Math.max(1, Math.min(4, building.upgradeLevel + 1));
        }
        return 1;
    }
    /** Multiplier profile. */
    public static class MultiplierProfile {
        /** Identifier. */
        public String id;
        /** Handling of levels beyond the listed values. */
        public String beyond;
        /** Level-to-multiplier map. */
        public final Map<Integer, Double> levels = new TreeMap<>();
        /**
         * Returns the multiplier for a level.
         * @param level the level
         * @return the multiplier
         */
        public double multiplier(int level) {
            Double exact = levels.get(level);
            if (exact != null) {
                return exact;
            }
            if (levels.isEmpty()) {
                return 1d;
            }
            int lastLevel = -1;
            double lastValue = 1d;
            int previousLevel = -1;
            double previousValue = 1d;
            for (Map.Entry<Integer, Double> entry : levels.entrySet()) {
                if (entry.getKey() > lastLevel) {
                    previousLevel = lastLevel;
                    previousValue = lastValue;
                    lastLevel = entry.getKey();
                    lastValue = entry.getValue();
                }
            }
            if ("continue-delta".equals(beyond) && level > lastLevel && previousLevel >= 0) {
                double perLevel = (lastValue - previousValue) / (lastLevel - previousLevel);
                return lastValue + perLevel * (level - lastLevel);
            }
            return lastValue;
        }
    }
    /** Per-building settings. */
    public static class BuildingEconomy {
        /** Building id. */
        public String id;
        /** Construction material settings. */
        public ResourceEconomy constructionMaterial;
        /** Should upgrades scale the planet surface? */
        public boolean surfaceScaleUpgrades;
    }
    /** Resource settings. */
    public static class ResourceEconomy {
        /** Base production per day. */
        public double productionPerDay;
        /** Base storage. */
        public double storage;
        /** Optional material build cost override. */
        public Double buildCost;
        /** Optional credit upgrade cost override. */
        public Integer upgradeCreditCost;
        /** Optional multiplier profile. */
        public MultiplierProfile multiplierProfile;
        /**
         * Returns the multiplier for a level.
         * @param level the level
         * @return the multiplier
         */
        public double multiplier(int level) {
            return multiplierProfile != null ? multiplierProfile.multiplier(level) : 1d;
        }
    }
}
