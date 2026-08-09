targetScope = 'subscription'

param rgName string = 'rg-azure-cost-demo'
param location string = 'eastasia'

resource rg 'Microsoft.Resources/resourceGroups@2021-04-01' = {
  name: rgName
  location: location
}

module resources './modules/resources.bicep' = {
  name: 'resourcesDeployment'
  scope: rg
  params: { location: location }
}
